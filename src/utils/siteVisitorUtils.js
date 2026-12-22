export const KIGALI_TIMEZONE = "Africa/Kigali";
export const SITE_VISITORS_UPDATED_EVENT = "imyanya:site-visitors-updated";
export const MAX_VISITOR_WINDOW_DAYS = 400;

const DAY_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const isValidCalendarDayKey = (value) => {
  if (typeof value !== "string" || !DAY_KEY_REGEX.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
};

export const formatUtcDateToDayKey = (date) => {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const parseDayKeyToUtcDate = (dayKey) => {
  if (!isValidCalendarDayKey(dayKey)) return null;
  const [year, month, day] = dayKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

export const toKigaliDayKey = (input) => {
  if (input === null || input === undefined || input === "") return null;

  if (typeof input === "string") {
    const trimmed = input.trim();
    if (!trimmed) return null;
    if (isValidCalendarDayKey(trimmed)) {
      return trimmed;
    }
    const isoPrefix = trimmed.slice(0, 10);
    if (/^\d{4}-\d{2}-\d{2}$/.test(isoPrefix) && trimmed.length === 10) {
      return null;
    }
  }

  let dateObj = null;
  if (typeof input?.toDate === "function") {
    dateObj = input.toDate();
  } else if (input instanceof Date) {
    dateObj = input;
  } else if (typeof input === "number" || typeof input === "string") {
    dateObj = new Date(input);
  }

  if (!(dateObj instanceof Date) || Number.isNaN(dateObj.getTime())) {
    return null;
  }

  try {
    const formatted = new Intl.DateTimeFormat("en-CA", {
      timeZone: KIGALI_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(dateObj);
    if (isValidCalendarDayKey(formatted)) {
      return formatted;
    }
  } catch {
    // Fallback to UTC+2 (Africa/Kigali has no DST)
  }

  const kigaliOffsetMs = 2 * 60 * 60 * 1000;
  return formatUtcDateToDayKey(new Date(dateObj.getTime() + kigaliOffsetMs));
};

export const getTodayKigaliDayKey = (now = new Date()) =>
  toKigaliDayKey(now) || formatUtcDateToDayKey(new Date());

export const sanitizeDailyVisitorsMap = (rawMap) => {
  if (!rawMap || typeof rawMap !== "object") return {};
  const result = {};
  for (const [key, val] of Object.entries(rawMap)) {
    if (!isValidCalendarDayKey(key)) continue;
    const count = Math.floor(Number(val));
    if (Number.isFinite(count) && count > 0) {
      result[key] = count;
    }
  }
  return result;
};

export const resolvePostDateWindow = (item, now = new Date()) => {
  const todayKey = getTodayKigaliDayKey(now);
  if (!item || typeof item !== "object") {
    return {
      startDay: null,
      endDay: null,
      rawEndDay: null,
      todayKey,
      isValidWindow: false,
    };
  }

  const startRaw =
    item.publishedAt ||
    item.createAt ||
    item.createdAt ||
    item.postedAt ||
    item.postedDate ||
    item.datePosted ||
    null;

  const endRaw =
    item.deadline ||
    item.deadlineDate ||
    item.validThrough ||
    item.expiresAt ||
    item.closingDate ||
    null;

  const parsedStart = toKigaliDayKey(startRaw);
  const rawEndDay = toKigaliDayKey(endRaw);

  const startDay = parsedStart || todayKey;
  const endDay = rawEndDay && rawEndDay < todayKey ? rawEndDay : todayKey;

  if (!isValidCalendarDayKey(startDay) || !isValidCalendarDayKey(endDay)) {
    return {
      startDay: null,
      endDay: null,
      rawEndDay,
      todayKey,
      isValidWindow: false,
    };
  }

  if (startDay > endDay) {
    return {
      startDay,
      endDay,
      rawEndDay,
      todayKey,
      isValidWindow: false,
    };
  }

  // Guard against corrupt historical timestamps pulling unbounded ranges
  const startUtc = parseDayKeyToUtcDate(startDay);
  const endUtc = parseDayKeyToUtcDate(endDay);
  const spanDays = Math.floor((endUtc.getTime() - startUtc.getTime()) / 86400000);
  const clampedStartDay =
    spanDays >= MAX_VISITOR_WINDOW_DAYS
      ? formatUtcDateToDayKey(
          new Date(endUtc.getTime() - (MAX_VISITOR_WINDOW_DAYS - 1) * 86400000)
        )
      : startDay;

  return {
    startDay: clampedStartDay,
    endDay,
    rawEndDay,
    todayKey,
    isValidWindow: true,
  };
};

export const sumVisitorsForDateRange = (
  dailyVisitorsMap,
  startDay,
  endDay
) => {
  if (
    !dailyVisitorsMap ||
    typeof dailyVisitorsMap !== "object" ||
    !isValidCalendarDayKey(startDay) ||
    !isValidCalendarDayKey(endDay) ||
    startDay > endDay
  ) {
    return 0;
  }

  const startUtc = parseDayKeyToUtcDate(startDay);
  const endUtc = parseDayKeyToUtcDate(endDay);
  if (!startUtc || !endUtc) return 0;

  let total = 0;
  let steps = 0;
  const cursor = new Date(startUtc.getTime());

  while (cursor.getTime() <= endUtc.getTime() && steps < MAX_VISITOR_WINDOW_DAYS) {
    const key = formatUtcDateToDayKey(cursor);
    const val = Math.floor(Number(dailyVisitorsMap[key] || 0));
    if (Number.isFinite(val) && val > 0) {
      total += val;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    steps += 1;
  }

  return total;
};

export const computeMatchedPostViews = ({
  itemViewsCount = 0,
  dailyVisitorsMap = {},
  item = null,
  now = new Date(),
} = {}) => {
  const baseViews = Math.max(0, Math.floor(Number(itemViewsCount) || 0));
  if (!item) return baseViews;

  const window = resolvePostDateWindow(item, now);
  if (!window.isValidWindow) return baseViews;

  const visitorTotal = sumVisitorsForDateRange(
    dailyVisitorsMap,
    window.startDay,
    window.endDay
  );

  return Math.max(baseViews, visitorTotal);
};

export const buildPostViewsTooltip = (item, now = new Date()) => {
  const window = resolvePostDateWindow(item, now);
  if (!window.isValidWindow) {
    return "Views recorded on Imyanya";
  }
  if (window.startDay === window.endDay) {
    return `Matches website accesses recorded on ${window.startDay}`;
  }
  const endNote =
    window.rawEndDay && window.rawEndDay < window.todayKey
      ? `${window.endDay} (closed)`
      : `${window.endDay} (to date)`;
  return `Matches website accesses recorded from ${window.startDay} to ${endNote}`;
};

export const isValidDayKey = isValidCalendarDayKey;
