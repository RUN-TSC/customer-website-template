import { createFileRoute } from '@tanstack/react-router'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { businessName } from '#/config/brand'
import { getSchema } from '#/lib/supabase/schema'

export const Route = createFileRoute('/api/mcp')({
  server: {
    handlers: {
      GET: async ({ request }) => handleGetDiscovery(request),
      POST: async ({ request }) => handleMcpRequest(request),
    },
  },
})

// Tool Definitions for ElevenLabs MCP Discovery
const MCP_TOOLS = [
  {
    name: 'list_todos',
    title: 'List Tasks & Todos',
    description: "List the principal's active tasks and todos in Flowstate CRM with optional status filtering (todo, in_progress, done).",
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['todo', 'in_progress', 'done', 'all'], description: 'Filter by task status (default: todo)' },
        limit: { type: 'number', description: 'Maximum number of tasks to return (default: 10)' },
      },
    },
  },
  {
    name: 'create_todo',
    title: 'Create Task / Todo',
    description: 'Create a new task in Flowstate CRM assigned to the principal broker.',
    inputSchema: {
      type: 'object',
      required: ['title'],
      properties: {
        title: { type: 'string', description: 'Brief task title or headline' },
        description: { type: 'string', description: 'Detailed instructions or memo for the task' },
        priority: { type: 'string', enum: ['high', 'medium', 'low'], description: 'Task priority level (default: high)' },
        client_name: { type: 'string', description: 'Name or phone of the client to attach the task to (optional)' },
      },
    },
  },
  {
    name: 'update_todo',
    title: 'Update Task Status',
    description: 'Update the status or priority of an existing CRM task.',
    inputSchema: {
      type: 'object',
      required: ['todo_id'],
      properties: {
        todo_id: { type: 'string', description: 'UUID or search title of the task to update' },
        status: { type: 'string', enum: ['todo', 'in_progress', 'done'], description: 'New status for the task' },
        priority: { type: 'string', enum: ['high', 'medium', 'low'], description: 'New priority level' },
      },
    },
  },
  {
    name: 'list_clients',
    title: 'Search CRM Clients',
    description: 'Search and list client files in Flowstate CRM by name, phone number, email, or lifecycle stage.',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search term for name, phone, or email' },
        limit: { type: 'number', description: 'Maximum records to return (default: 10)' },
      },
    },
  },
  {
    name: 'create_client',
    title: 'Create New Client',
    description: 'Create a new borrower client profile in Flowstate CRM.',
    inputSchema: {
      type: 'object',
      required: ['name'],
      properties: {
        name: { type: 'string', description: 'Full name of the borrower' },
        phone: { type: 'string', description: 'Contact phone number' },
        email: { type: 'string', description: 'Contact email address' },
        notes: { type: 'string', description: 'Initial notes or loan scenario requirements' },
      },
    },
  },
  {
    name: 'create_journal_entry',
    title: 'Create Journal / Note',
    description: `Log an activity note or journal entry for a client or the ${businessName} organization.`,
    inputSchema: {
      type: 'object',
      required: ['content'],
      properties: {
        client_name: { type: 'string', description: 'Name or phone of the client (optional)' },
        title: { type: 'string', description: 'Subject or title of the note' },
        content: { type: 'string', description: 'The text of the note or voice memo' },
      },
    },
  },
  {
    name: 'get_pipeline_stats',
    title: 'Get Pipeline & CRM Overview',
    description: 'Get dashboard statistics including count of active leads, open tasks, recent loan applications, and client volume.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
]

async function handleGetDiscovery(request: Request) {
  const url = new URL(request.url)
  const origin = url.origin || 'https://your-business-website.vercel.app'

  // If standard JSON is specifically requested
  if (url.searchParams.get('format') === 'json') {
    return new Response(
      JSON.stringify({
        name: `Flowstate CRM MCP Server for ${businessName}`,
        version: '1.0.0',
        protocol: 'mcp-jsonrpc-2.0',
        tools: MCP_TOOLS,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
      },
    )
  }

  // Standard MCP Server-Sent Events (SSE) Transport (Default)
  const sessionId = Math.random().toString(36).substring(2, 15)
  const endpointUrl = `${origin}/api/mcp?sessionId=${sessionId}`
  const ssePayload = `event: endpoint\r\ndata: ${endpointUrl}\r\n\r\n`

  return new Response(ssePayload, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'Connection': 'keep-alive',
      'Access-Control-Allow-Origin': '*',
      'X-Accel-Buffering': 'no',
    },
  })
}

async function handleMcpRequest(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>
    const method = body?.method as string
    const id = body?.id ?? 1
    const params = (body?.params as Record<string, unknown>) || {}

    // 1. Initialize Handshake
    if (method === 'initialize') {
      return jsonRpcSuccess(id, {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: {
          name: 'flowstate-crm-mcp',
          version: '1.0.0',
        },
      })
    }

    // 2. Tools List Discovery
    if (method === 'tools/list') {
      return jsonRpcSuccess(id, { tools: MCP_TOOLS })
    }

    // 3. Tool Execution
    if (method === 'tools/call') {
      const toolName = params?.name as string
      const args = (params?.arguments as Record<string, unknown>) || {}
      const result = await executeTool(toolName, args)
      return jsonRpcSuccess(id, { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] })
    }

    return jsonRpcError(id, -32601, `Method not found: ${method}`)
  } catch (err) {
    console.error('[mcp-server] error:', err)
    return jsonRpcError(null, -32603, err instanceof Error ? err.message : String(err))
  }
}

async function executeTool(name: string, args: Record<string, unknown>) {
  const serviceClient = getSupabaseServiceClient()

  // Get Flowstate org and manager context
  const [{ data: org }, { data: manager }] = await Promise.all([
    serviceClient.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_org_id').single(),
    serviceClient.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_manager_id').single(),
  ])

  const orgId = org?.value
  const managerId = manager?.value

  if (!orgId || !managerId) {
    throw new Error('Flowstate CRM context not configured')
  }

  switch (name) {
    case 'list_todos': {
      const statusFilter = (args.status as string) || 'todo'
      const limit = Number(args.limit) || 10

      let query = serviceClient
        .from('todos')
        .select('id, title, description, status, priority, created_at, client_id')
        .eq('assigned_to', managerId)
        .order('created_at', { ascending: false })
        .limit(limit)

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter)
      }

      const { data, error } = await query
      if (error) throw error
      return { total: data?.length || 0, todos: data }
    }

    case 'create_todo': {
      const title = args.title as string
      const description = (args.description as string) || ''
      const priority = (args.priority as string) || 'high'
      const clientName = args.client_name as string

      let clientId: string | null = null
      if (clientName) {
        const { data: client } = await serviceClient
          .from('clients')
          .select('id')
          .eq('organization_id', orgId)
          .ilike('name', `%${clientName}%`)
          .limit(1)
          .maybeSingle()
        if (client) clientId = client.id
      }

      const { data, error } = await serviceClient
        .from('todos')
        .insert({
          title,
          description,
          status: 'todo',
          priority,
          client_id: clientId,
          created_by: managerId,
          assigned_to: managerId,
          assigned_by: managerId,
          assigned_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) throw error
      return { success: true, message: `Task created: ${title}`, todo: data }
    }

    case 'update_todo': {
      const todoId = args.todo_id as string
      const status = args.status as string
      const priority = args.priority as string

      const updates: Record<string, unknown> = { updated_at: new Date().toISOString() }
      if (status) updates.status = status
      if (priority) updates.priority = priority

      let query = serviceClient.from('todos').update(updates)
      if (todoId.match(/^[0-9a-fA-F-]{36}$/)) {
        query = query.eq('id', todoId)
      } else {
        query = query.ilike('title', `%${todoId}%`).eq('assigned_to', managerId)
      }

      const { data, error } = await query.select().limit(1)
      if (error) throw error
      return { success: true, message: 'Task updated successfully', updated: data }
    }

    case 'list_clients': {
      const q = (args.query as string) || ''
      const limit = Number(args.limit) || 10

      let query = serviceClient
        .from('clients')
        .select('id, name, email, phone, notes, lifecycle_stage, lead_status, updated_at')
        .eq('organization_id', orgId)
        .order('updated_at', { ascending: false })
        .limit(limit)

      if (q) {
        query = query.or(`name.ilike.%${q}%,phone.ilike.%${q}%,email.ilike.%${q}%,notes.ilike.%${q}%`)
      }

      const { data, error } = await query
      if (error) throw error
      return { total: data?.length || 0, clients: data }
    }

    case 'create_client': {
      const name = args.name as string
      const phone = (args.phone as string) || null
      const email = (args.email as string) || null
      const notes = (args.notes as string) || ''

      const { data, error } = await serviceClient
        .from('clients')
        .insert({
          organization_id: orgId,
          name,
          phone,
          email,
          notes,
          lifecycle_stage: 'lead',
          lead_status: 'new',
          status: 'active',
          source: 'voice_ai',
          assigned_to: managerId,
          created_by: managerId,
          updated_by: managerId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) throw error
      return { success: true, message: `Client profile created for ${name}`, client: data }
    }

    case 'create_journal_entry': {
      const clientName = args.client_name as string
      const title = (args.title as string) || 'Voice Note via AI assistant'
      const content = (args.content as string) || ''

      let clientId: string | null = null
      if (clientName) {
        const { data: client } = await serviceClient
          .from('clients')
          .select('id')
          .eq('organization_id', orgId)
          .ilike('name', `%${clientName}%`)
          .limit(1)
          .maybeSingle()
        if (client) clientId = client.id
      }

      const { data, error } = await serviceClient
        .from('client_activities')
        .insert({
          client_id: clientId,
          type: 'note',
          title,
          description: content,
          outcome: 'positive',
          created_by: managerId,
          assigned_to: managerId,
          metadata: { source: 'maximus_mcp', timestamp: new Date().toISOString() },
        })
        .select()
        .single()

      if (error) throw error
      return { success: true, message: 'Journal entry saved to CRM', activity: data }
    }

    case 'get_pipeline_stats': {
      const [clientsRes, todosRes, leadsRes] = await Promise.all([
        serviceClient.from('clients').select('id, lifecycle_stage', { count: 'exact' }).eq('organization_id', orgId),
        serviceClient.from('todos').select('id, status', { count: 'exact' }).eq('assigned_to', managerId),
        serviceClient.schema(getSchema()).from('leads').select('id', { count: 'exact' }),
      ])

      const openTodos = todosRes.data?.filter((t) => t.status === 'todo').length || 0

      return {
        total_clients: clientsRes.count || 0,
        open_tasks: openTodos,
        total_leads_captured: leadsRes.count || 0,
        pipeline_status: 'Healthy',
      }
    }

    default:
      throw new Error(`Unsupported tool: ${name}`)
  }
}

function jsonRpcSuccess(id: unknown, result: unknown) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, result }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}

function jsonRpcError(id: unknown, code: number, message: string) {
  return new Response(JSON.stringify({ jsonrpc: '2.0', id, error: { code, message } }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
}
