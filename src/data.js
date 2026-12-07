import { dayNumber, sortClasses, toDateString } from './utils';

// Sample data used until the pages are connected to the Express API.
// Every demo password is ngsf2026.

export const accounts = [
  { id: 1, fullName: 'Alex Kim', email: 'alex@ngsf.com', password: 'ngsf2026', role: 'admin', joined: '2023-01-09' },
  { id: 2, fullName: 'Jordan Davis', email: 'jordan@ngsf.com', password: 'ngsf2026', role: 'member', joined: '2024-03-12' },
  { id: 3, fullName: 'Maya Thompson', email: 'maya@example.com', password: 'ngsf2026', role: 'member', joined: '2023-08-02' },
  { id: 4, fullName: 'Chris Bennett', email: 'chris@example.com', password: 'ngsf2026', role: 'member', joined: '2025-01-20' },
  { id: 5, fullName: 'Sam Rivera', email: 'sam@example.com', password: 'ngsf2026', role: 'member', joined: '2025-06-14' },
  { id: 6, fullName: 'Taylor Morgan', email: 'taylor@example.com', password: 'ngsf2026', role: 'member', joined: '2022-11-05' },
  { id: 7, fullName: 'Ethan Brooks', email: 'ethan@example.com', password: 'ngsf2026', role: 'member', joined: '2026-02-09' },
  { id: 8, fullName: 'Priya Patel', email: 'priya@example.com', password: 'ngsf2026', role: 'member', joined: '2025-09-30' }
];

// day: 1 = Monday ... 7 = Sunday. time uses the 24-hour clock.
export const classes = [
  { id: 1, day: 1, time: '11:30', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 2, day: 1, time: '17:00', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 3, day: 1, time: '18:30', name: 'Kids Jiu Jitsu', type: 'kids', note: '', cancelled: false },
  { id: 4, day: 1, time: '18:30', name: 'MMA', type: 'mma', note: 'Fighters only', cancelled: false },
  { id: 5, day: 2, time: '11:30', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 6, day: 2, time: '17:00', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 7, day: 2, time: '17:00', name: 'Kickboxing', type: 'kickboxing', note: 'Mat 2', cancelled: false },
  { id: 8, day: 2, time: '18:30', name: 'Wrestling', type: 'wrestling', note: '', cancelled: false },
  { id: 9, day: 3, time: '06:00', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 10, day: 3, time: '11:30', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 11, day: 3, time: '17:00', name: 'Kickboxing', type: 'kickboxing', note: 'Hard sparring', cancelled: true },
  { id: 12, day: 3, time: '17:00', name: 'Beginner Jiu Jitsu', type: 'beginner', note: 'Mat 2', cancelled: false },
  { id: 13, day: 3, time: '18:30', name: 'Kids Jiu Jitsu', type: 'kids', note: '', cancelled: false },
  { id: 14, day: 3, time: '18:30', name: 'MMA', type: 'mma', note: 'Fighters only', cancelled: false },
  { id: 15, day: 4, time: '11:30', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 16, day: 4, time: '17:00', name: 'Jiu Jitsu', type: 'jiu-jitsu', note: '', cancelled: false },
  { id: 17, day: 4, time: '18:30', name: 'Beginner Kickboxing', type: 'beginner', note: '', cancelled: false },
  { id: 18, day: 5, time: '17:00', name: 'MMA', type: 'mma', note: '', cancelled: false },
  { id: 19, day: 5, time: '18:30', name: 'Kids Jiu Jitsu', type: 'kids', note: '', cancelled: false },
  { id: 20, day: 5, time: '18:30', name: 'Beginner Jiu Jitsu', type: 'beginner', note: 'Mat 2', cancelled: false },
  { id: 21, day: 6, time: '09:00', name: 'Kickboxing', type: 'kickboxing', note: '', cancelled: false },
  { id: 22, day: 6, time: '10:00', name: 'Open Mat', type: 'open-mat', note: '', cancelled: false },
  { id: 23, day: 7, time: '09:00', name: 'Kickboxing', type: 'kickboxing', note: '', cancelled: false },
  { id: 24, day: 7, time: '10:00', name: 'Open Mat', type: 'open-mat', note: '', cancelled: false }
];

export const announcements = [
  {
    id: 1,
    title: 'Gym closed for Thanksgiving',
    body: 'The gym will be closed Thursday, November 26. Regular classes resume Friday evening. Enjoy the holiday with your family!',
    category: 'closure',
    date: '2026-11-20'
  },
  {
    id: 2,
    title: 'Wednesday Kickboxing class update',
    body: "Wednesday's 5:00 PM Kickboxing class is cancelled while the mats are replaced. Members are welcome at Open Mat on Saturday.",
    category: 'schedule',
    date: '2026-11-12'
  },
  {
    id: 3,
    title: 'Fall Grappling Tournament',
    body: 'Registration is open for the regional tournament on November 21. Speak with a coach to join the team and get your weigh-in details.',
    category: 'tournament',
    date: '2026-11-03'
  },
  {
    id: 4,
    title: 'New early-morning Jiu Jitsu',
    body: 'We added a 6:00 AM Jiu Jitsu class every Wednesday for members who train before work. All levels welcome.',
    category: 'general',
    date: '2026-10-20'
  }
];

// The days each member usually trains (1 = Monday ... 7 = Sunday).
const regulars = [
  { memberId: 2, days: [1, 3, 6] },
  { memberId: 3, days: [1, 2, 4] },
  { memberId: 4, days: [2, 4, 6] },
  { memberId: 5, days: [3, 5] },
  { memberId: 6, days: [1, 3, 5, 6] },
  { memberId: 7, days: [4, 7] },
  { memberId: 8, days: [2, 6] }
];

// Builds about ten weeks of attendance history: on a member's regular days,
// they went to the first class of that day.
function makeAttendance() {
  const records = [];

  for (let daysAgo = 70; daysAgo >= 1; daysAgo--) {
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    const day = dayNumber(date);

    const classesThatDay = sortClasses(classes.filter(c => c.day === day && !c.cancelled));
    if (classesThatDay.length === 0) continue;
    const firstClass = classesThatDay[0];

    regulars.forEach(regular => {
      if (regular.days.includes(day)) {
        records.push({
          id: records.length + 1,
          memberId: regular.memberId,
          classId: firstClass.id,
          date: toDateString(date)
        });
      }
    });
  }

  return records;
}

export const attendance = makeAttendance();
