import { supabase } from '../lib/supabase'

export const reportService = {
  submitReport: async (reporterId: string, reportedId: string, reason: string, details?: string): Promise<void> => {
    const { error } = await supabase
      .from('reports')
      .insert({
        reporter_id: reporterId,
        reported_id: reportedId,
        reason,
        details: details || null,
      })
    if (error) throw error
  },
}
