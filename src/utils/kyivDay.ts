const TIME_ZONE = "Europe/Kyiv";

// «2026-12-19» з поля дати → момент початку чи кінця цієї доби за київським часом
export function kyivDayBoundary(date: string, edge: "start" | "end"): string {
  const offset = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    timeZoneName: "longOffset",
  })
    .formatToParts(new Date(`${date}T12:00:00Z`))
    .find(part => part.type === "timeZoneName")
    ?.value.slice(3);
  const time = edge === "start" ? "00:00:00.000" : "23:59:59.999";
  return `${date}T${time}${offset || "+00:00"}`;
}

export const formatKyivTime = (iso: string): string =>
  new Date(iso).toLocaleString("uk-UA", { timeZone: TIME_ZONE });
