/** Plain-language labels for the attendance codes the API returns (#47). */
const RESOLUTION: Record<string, string> = {
  NO_LINK: 'No class link was submitted, so the class was not held. It counts as a tutor miss.',
  TECHNICAL: 'The tutor reported a technical failure. It counts as a tutor miss.',
  TUTOR_ADMITTED: 'The tutor said the class was not held. It counts as a tutor miss.',
  TUTOR_SILENT_STUDENT_WAITED:
    'The student waited in the room and the tutor never joined. It counts as a tutor miss.',
  ONLY_STUDENTS_JOINED: 'Only students joined the room. It counts as a tutor miss.',
  HELD_CONFIRMED: 'The class was held.',
  STUDENT_CONFIRMED: 'The class was held, confirmed by the student.',
  ALL_STUDENTS_ABSENT: 'The class was held but no student attended. It counts as delivered.',
  ONLY_TUTOR_JOINED: 'Only the tutor joined. It counts as delivered, with no make-up.',
  MANUAL_MISS: 'An admin recorded this class as missed.',
  ADMIN_HELD: 'An admin decided the class was held.',
  ADMIN_TUTOR_MISS: 'An admin decided this was a tutor miss.',
  ADMIN_STUDENT_MISS: 'An admin decided this was a student miss.',
  NOBODY_ANSWERED: 'Nobody answered, so an admin has to decide.',
};

const REVIEW: Record<string, string> = {
  SHORT_CLASS: 'The class was much shorter than planned',
  NO_MEMBERS: 'The class has no paid students',
  DISPUTE: 'The outcome was disputed',
  TUTOR_HELD_BUT_STUDENT_SAYS_NO_SHOW: 'Tutor says held, student says the tutor never showed',
  ROLL_ABSENT_BUT_STUDENT_ATTENDED: 'Tutor marked the student absent, student says attended',
  ROLL_ABSENT_BUT_STUDENT_JOINED: 'Tutor marked the student absent, but they clicked Join',
  ATTENDED_WITHOUT_JOIN: 'Student says attended but never clicked Join',
  TUTOR_NOT_HELD_BUT_STUDENT_ATTENDED: 'Tutor says not held, student says attended',
  TUTOR_JOINED_BUT_STUDENT_SAYS_NO_SHOW: 'Tutor joined, student says the tutor never showed',
  STUDENT_ATTENDED_TUTOR_NEVER_JOINED: 'Student says attended, the tutor never clicked Join',
};

export const resolutionText = (code?: string | null) =>
  (code && RESOLUTION[code]) || 'The outcome has been decided.';

export const reviewReasonText = (codes?: string | null) =>
  (codes ?? '')
    .split(',')
    .filter(Boolean)
    .map((c) => REVIEW[c] ?? c)
    .join('; ');
