// QA only: no platform permissions, notification scheduling, cancellation or delivery.
export const notificationsAvailable = () => true;
export const scheduleReminder = async () => 'fixture-reminder';
export const cancelRemindersOfKind = async () => {};
export const morningOf = date => new Date(`${date}T08:00:00+08:00`);
