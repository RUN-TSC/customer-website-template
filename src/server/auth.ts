import { createServerFn } from '@tanstack/react-start'
import { getSupabaseServerClient } from '#/lib/supabase/server'
import { getSupabaseServiceClient } from '#/lib/supabase/service'
import { getSchema } from '#/lib/supabase/schema'

export const getUserFn = createServerFn({ method: 'GET' }).handler(async () => {
  const supabase = getSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return null

  const { data: profile } = await supabase
    .schema(getSchema())
    .from('profiles')
    .select('full_name, role')
    .eq('id', user.id)
    .single()

  return {
    id: user.id,
    email: user.email,
    fullName: profile?.full_name ?? null,
    role: profile?.role ?? 'user',
  }
})

export const loginFn = createServerFn({ method: 'POST' })
  .validator((d: { email: string; password: string }) => d)
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    const { error } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    })

    if (error) {
      return { error: true, message: error.message } as const
    }

    return { error: false } as const
  })

export const signupFn = createServerFn({ method: 'POST' })
  .validator((d: { email: string; password: string; fullName: string }) => d)
  .handler(async ({ data }) => {
    const supabase = getSupabaseServerClient()
    const { data: signUpData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: { full_name: data.fullName },
      },
    })

    if (error) {
      return { error: true, message: error.message } as const
    }

    const user = signUpData?.user
    if (user) {
      try {
        const service = getSupabaseServiceClient()

        const [{ data: org }, { data: manager }] = await Promise.all([
          service.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_org_id').single(),
          service.schema(getSchema()).from('settings').select('value').eq('key', 'flowstate_manager_id').single(),
        ])

        if (org?.value && manager?.value) {
          await service
            .from('clients')
            .update({
              name: data.fullName,
              user_id: user.id,
              created_by: user.id,
              updated_by: user.id,
              updated_at: new Date().toISOString(),
            })
            .eq('email', data.email)
            .eq('organization_id', org.value)
            .is('user_id', null)
            .is('created_by', null)
        }
      } catch (err) {
        console.error('Signup Flowstate link failed:', err)
      }
    }

    return { error: false } as const
  })

export const logoutFn = createServerFn({ method: 'POST' }).handler(async () => {
  const supabase = getSupabaseServerClient()
  const { error } = await supabase.auth.signOut()

  if (error) {
    return { error: true, message: error.message } as const
  }

  return { error: false } as const
})
