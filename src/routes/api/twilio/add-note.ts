import { createFileRoute } from '@tanstack/react-router'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { principalName } from '#/config/brand'
import { getSchema } from '#/lib/supabase/schema'

export const Route = createFileRoute('/api/twilio/add-note')({
  server: {
    handlers: {
      GET: async ({ request }) => handleAddNote(request),
      POST: async ({ request }) => handleAddNote(request),
    },
  },
})

async function handleAddNote(request: Request) {
  try {
    let clientIdentifier = ''
    let noteText = ''
    let noteType = 'note' // 'note', 'task', 'call'
    let priority = 'high'

    const contentType = request.headers.get('content-type') || ''
    if (contentType.includes('application/json')) {
      try {
        const body = (await request.json()) as Record<string, unknown>
        clientIdentifier = (body?.client_name as string) || (body?.phone as string) || (body?.client as string) || ''
        noteText = (body?.note as string) || (body?.message as string) || (body?.text as string) || ''
        noteType = (body?.type as string) || noteType
        priority = (body?.priority as string) || priority
      } catch {}
    } else if (contentType.includes('application/x-www-form-urlencoded')) {
      try {
        const formData = await request.formData()
        clientIdentifier = (formData.get('client_name') as string) || (formData.get('phone') as string) || (formData.get('client') as string) || ''
        noteText = (formData.get('note') as string) || (formData.get('message') as string) || ''
        noteType = (formData.get('type') as string) || noteType
      } catch {}
    } else {
      const url = new URL(request.url)
      clientIdentifier = url.searchParams.get('client_name') || url.searchParams.get('phone') || ''
      noteText = url.searchParams.get('note') || url.searchParams.get('message') || ''
    }

    if (!noteText) {
      return new Response(JSON.stringify({ error: 'Note text is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const serviceClient = getSupabaseServiceClient()

    // 1. Get Flowstate context
    const [{ data: org }, { data: manager }] = await Promise.all([
      serviceClient.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_org_id').single(),
      serviceClient.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_manager_id').single(),
    ])

    const orgId = org?.value
    const managerId = manager?.value

    if (!orgId || !managerId) {
      return new Response(JSON.stringify({ error: 'CRM context not found' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    // 2. Look up client if identifier provided
    let clientId: string | null = null
    let clientName = clientIdentifier || 'General Note'

    if (clientIdentifier) {
      const cleanPhone = clientIdentifier.replace(/[^\d+]/g, '')
      let query = serviceClient.from('clients').select('id, name, notes').eq('organization_id', orgId)

      if (cleanPhone.length >= 8) {
        query = query.or(`phone.eq.${cleanPhone},phone.ilike.%${cleanPhone.slice(-8)}%`)
      } else {
        query = query.ilike('name', `%${clientIdentifier}%`)
      }

      const { data: matchedClient } = await query.order('updated_at', { ascending: false }).limit(1).maybeSingle()
      if (matchedClient) {
        clientId = matchedClient.id
        clientName = matchedClient.name
      }
    }

    const timestampStr = new Date().toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Australia/Melbourne',
    })

    // 3. Log to client_activities timeline
    if (clientId) {
      await serviceClient.from('client_activities').insert({
        client_id: clientId,
        type: noteType === 'task' ? 'task' : 'note',
        title: `Note from ${principalName} (${timestampStr})`,
        description: noteText,
        outcome: 'positive',
        created_by: managerId,
        assigned_to: managerId,
        metadata: { source: 'voice_ai', timestamp: new Date().toISOString() },
      })

      // Update client top-level notes
      await serviceClient
        .from('clients')
        .update({
          notes: `[${timestampStr}] ${noteText}`,
          updated_at: new Date().toISOString(),
          updated_by: managerId,
        })
        .eq('id', clientId)
    }

    // 4. Create/update a task in todos if specified or as follow-up action
    const { data: todo } = await serviceClient
      .from('todos')
      .insert({
        title: clientId ? `Note for ${clientName}: ${noteText.slice(0, 50)}...` : `Task: ${noteText.slice(0, 50)}...`,
        description: `[Logged via AI assistant on ${timestampStr}]:\n${noteText}`,
        status: 'todo',
        priority: priority === 'high' ? 'high' : 'medium',
        client_id: clientId || null,
        created_by: managerId,
        assigned_to: managerId,
        assigned_by: managerId,
        assigned_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select('id')
      .single()

    return new Response(
      JSON.stringify({
        success: true,
        message: clientId
          ? `Note saved to ${clientName}'s activity timeline and task list.`
          : `Task logged successfully to your CRM list.`,
        client_id: clientId,
        todo_id: todo?.id,
      }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  } catch (err) {
    console.error('[add-note-api] error:', err)
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    )
  }
}
