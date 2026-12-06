'use server';

import { revalidatePath } from 'next/cache';

import { getSupabaseAdmin } from '@/lib/supabase';
import { isLeadStatus } from '@/lib/leads';

/**
 * Admin mutations.
 *
 * These are reachable only through /admin, which proxy.ts gates with HTTP
 * Basic Auth, so there is no second authorization check here. They are plain
 * form actions so the admin works without JavaScript.
 */

export async function updateLeadStatus(formData: FormData) {
  const id = formData.get('id');
  const status = formData.get('status');

  if (typeof id !== 'string' || !isLeadStatus(status)) {
    throw new Error('Invalid status update');
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('leads')
    .update({ status })
    .eq('id', id);

  if (error) throw error;

  revalidatePath('/admin');
}

export async function updateLeadNotes(formData: FormData) {
  const id = formData.get('id');
  const notes = formData.get('notes');

  if (typeof id !== 'string') {
    throw new Error('Invalid notes update');
  }

  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from('leads')
    .update({ notes: typeof notes === 'string' && notes ? notes : null })
    .eq('id', id);

  if (error) throw error;

  revalidatePath('/admin');
}
