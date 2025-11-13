// storage.js — stockage en mémoire (pour TP sans DB)
const data = {
  students: [],
  courses: [],
  enrollments: [], // { studentId, courseId }
};

let studentId = 1;
let courseId = 1;

function list(collection) {
  return data[collection];
}

function get(collection, id) {
  return data[collection].find((item) => item.id === Number(id));
}

function create(collection, payload) {
  if (collection === 'students') {
    if (data.students.find((s) => s.email === payload.email)) {
      return { error: 'Email must be unique' };
    }
  }
  let id;
  if (collection === 'students') {
    id = studentId;
    studentId += 1;
  } else {
    id = courseId;
    courseId += 1;
  }
  const item = { id, ...payload };
  data[collection].push(item);
  return item;
}

function remove(collection, id) {
  if (collection === 'students') {
    if (data.enrollments.find((e) => e.studentId === Number(id))) {
      return { error: 'Cannot delete student: enrolled in a course' };
    }
  }
  const idx = data[collection].findIndex((it) => it.id === Number(id));
  if (idx === -1) return false;
  data[collection].splice(idx, 1);
  return true;
}

function enroll(enrollStudentId, enrollCourseId) {
  // Vérifie que le cours existe
  const course = get('courses', enrollCourseId);
  if (!course) return { error: 'Course not found' };
  // Vérifie que l'étudiant existe
  const student = get('students', enrollStudentId);
  if (!student) return { error: 'Student not found' };
  // Vérifie que l'étudiant n'est pas déjà inscrit
  const enrollment = data.enrollments.find(
    (e) => e.studentId === Number(enrollStudentId) && e.courseId === Number(enrollCourseId)
  );
  if (enrollment) {
    return { error: 'Student already enrolled in this course' };
  }
  data.enrollments.push({
    studentId: Number(enrollStudentId),
    courseId: Number(enrollCourseId),
  });
  return { success: true };
}

function unenroll(unenrollStudentId, unenrollCourseId) {
  const idx = data.enrollments.findIndex(
    (e) => e.studentId === Number(unenrollStudentId) && e.courseId === Number(unenrollCourseId)
  );
  if (idx === -1) return { error: 'Enrollment not found' };
  data.enrollments.splice(idx, 1);
  return { success: true };
}

function getStudentCourses(getStudentId) {
  return data.enrollments
    .filter((e) => e.studentId === Number(getStudentId))
    .map((e) => get('courses', e.courseId));
}

function getCourseStudents(getCourseId) {
  return data.enrollments
    .filter((e) => e.courseId === Number(getCourseId))
    .map((e) => get('students', e.studentId));
}

function reset() {
  // utile pour les tests : réinitialiser l'état
  data.students = [];
  data.courses = [];
  data.enrollments = [];
  studentId = 1;
  courseId = 1;
}

function seed() {
  // Ajoute quelques étudiants
  create('students', { name: 'Alice', email: 'alice@example.com' });
  create('students', { name: 'Bob', email: 'bob@example.com' });
  create('students', { name: 'Charlie', email: 'charlie@example.com' });
  // Ajoute quelques cours
  create('courses', { title: 'Math', teacher: 'Mr. Smith' });
  create('courses', { title: 'Physics', teacher: 'Dr. Brown' });
  create('courses', { title: 'History', teacher: 'Ms. Clark' });
}

module.exports = {
  list,
  get,
  create,
  remove,
  reset,
  enroll,
  unenroll,
  getStudentCourses,
  getCourseStudents,
  seed,
};
