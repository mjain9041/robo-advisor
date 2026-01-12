/**
 * Utility functions for determining market hours and execution dates
 * Markets are open Monday through Friday
 */

export function getNextMarketOpenDate(date: Date = new Date()): Date {
  const nextDate = new Date(date);
  
  // If it's Saturday (6) or Sunday (0), move to Monday
  if (nextDate.getDay() === 0) {
    // Sunday - move to Monday
    nextDate.setDate(nextDate.getDate() + 1);
  } else if (nextDate.getDay() === 6) {
    // Saturday - move to Monday
    nextDate.setDate(nextDate.getDate() + 2);
  } else if (nextDate.getDay() === 5 && nextDate.getHours() >= 16) {
    // Friday after market close (4 PM ET = 16:00) - move to Monday
    nextDate.setDate(nextDate.getDate() + 3);
    nextDate.setHours(9, 30, 0, 0); // Market opens at 9:30 AM
  } else if (nextDate.getHours() >= 16) {
    // After market close on weekday - move to next day
    nextDate.setDate(nextDate.getDate() + 1);
    nextDate.setHours(9, 30, 0, 0);
  } else if (nextDate.getHours() < 9 || (nextDate.getHours() === 9 && nextDate.getMinutes() < 30)) {
    // Before market open - set to today's market open
    nextDate.setHours(9, 30, 0, 0);
  }
  // If it's during market hours, use current time (or next minute for execution)

  return nextDate;
}

export function formatExecutionTime(date: Date): string {
  return date.toISOString();
}

