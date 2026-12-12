export const IS_DEMO = true

const DAY = 86_400_000
export const inDays = (n: number) => new Date(Date.now() + n * DAY).toISOString()





export const demoDeadlines = [
  { id: 1, label: 'Exam: Social Network Analysis', date: inDays(6) },
  { id: 2, label: 'TP submission', date: inDays(3) },
  { id: 3, label: 'Portfolio v1 online', date: inDays(21) },
]

export const demoWeek = [
  { d: 'M', h: 3.5 }, { d: 'T', h: 2 }, { d: 'W', h: 4 },
  { d: 'T', h: 1 }, { d: 'F', h: 3 }, { d: 'S', h: 5 }, { d: 'S', h: 0 },
]

export const mainObjective = {
  title: 'Become a hireable data analyst',
  progress: 38,
}

export const quote = 'Discipline is choosing between what you want now and what you want most.'