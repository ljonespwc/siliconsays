import { createServiceClient } from "@/lib/supabase";
import type { Database } from "@/types/database";

type Survey = Database["public"]["Tables"]["surveys"]["Row"];

type SurveySuccess = { survey: Survey; error?: undefined };
type SurveyError = { survey?: undefined; error: string };
type SurveyResult = SurveySuccess | SurveyError;

/**
 * Fetch today's open survey.
 * Filters by status = 'open' and opened_at within today's UTC date range.
 */
export async function getTodaySurvey(): Promise<SurveyResult> {
  const supabase = createServiceClient();

  const todayStart = new Date();
  todayStart.setUTCHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setUTCHours(23, 59, 59, 999);

  const { data, error } = await supabase
    .from("surveys")
    .select("*")
    .eq("status", "open")
    .gte("opened_at", todayStart.toISOString())
    .lte("opened_at", todayEnd.toISOString())
    .single();

  if (error || !data) {
    return { error: "No open survey found for today" };
  }

  return { survey: data as Survey };
}
