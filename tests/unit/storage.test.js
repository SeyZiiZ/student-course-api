const storage = require('../../src/services/storage');

beforeEach(() => {
  storage.reset();
  storage.seed();
});

// Tests existants
test('should allow duplicate course title', () => {
  const result = storage.create('courses', { title: 'Math', teacher: 'Someone' });
  expect(result.title).toBe('Math');
});

test('should list seeded students', () => {
  const students = storage.list('students');
  expect(students.length).toBe(3);
  expect(students[0].name).toBe('Alice');
});

test('should create a new student', () => {
  const result = storage.create('students', { name: 'David', email: 'david@example.com' });
  expect(result.name).toBe('David');
  expect(storage.list('students').length).toBe(4);
});

test('should not allow duplicate student email', () => {
  const result = storage.create('students', { name: 'Eve', email: 'alice@example.com' });
  expect(result.error).toBe('Email must be unique');
});

test('should delete a student', () => {
  const students = storage.list('students');
  const result = storage.remove('students', students[0].id);
  expect(result).toBe(true);
});

test('should allow more than 3 students in a course', () => {
  const students = storage.list('students');
  const course = storage.list('courses')[0];
  storage.create('students', { name: 'Extra', email: 'extra@example.com' });
  storage.create('students', { name: 'Extra2', email: 'extra2@example.com' });
  storage.enroll(students[0].id, course.id);
  storage.enroll(students[1].id, course.id);
  storage.enroll(students[2].id, course.id);
  const result = storage.enroll(4, course.id);
  expect(result.success).toBe(true);
});

// Nouveaux tests pour améliorer la couverture

describe('Storage - Course operations', () => {
  test('should list seeded courses', () => {
    const courses = storage.list('courses');
    expect(courses.length).toBe(3);
    expect(courses[0].title).toBe('Math');
  });

  test('should create a new course', () => {
    const result = storage.create('courses', { title: 'Chemistry', teacher: 'Dr. White' });
    expect(result.title).toBe('Chemistry');
    expect(result.teacher).toBe('Dr. White');
    expect(storage.list('courses').length).toBe(4);
  });

  test('should get a course by id', () => {
    const courses = storage.list('courses');
    const course = storage.get('courses', courses[0].id);
    expect(course).toBeDefined();
    expect(course.title).toBe('Math');
  });

  test('should return undefined for non-existent course', () => {
    const course = storage.get('courses', 999);
    expect(course).toBeUndefined();
  });

  test('should delete a course', () => {
    const courses = storage.list('courses');
    const result = storage.remove('courses', courses[0].id);
    expect(result).toBe(true);
    expect(storage.list('courses').length).toBe(2);
  });

  test('should return false when deleting non-existent course', () => {
    const result = storage.remove('courses', 999);
    expect(result).toBe(false);
  });
});

describe('Storage - Student operations', () => {
  test('should get a student by id', () => {
    const students = storage.list('students');
    const student = storage.get('students', students[0].id);
    expect(student).toBeDefined();
    expect(student.name).toBe('Alice');
  });

  test('should return undefined for non-existent student', () => {
    const student = storage.get('students', 999);
    expect(student).toBeUndefined();
  });

  test('should return false when deleting non-existent student', () => {
    const result = storage.remove('students', 999);
    expect(result).toBe(false);
  });

  test('should not delete student enrolled in a course', () => {
    const students = storage.list('students');
    const courses = storage.list('courses');
    storage.enroll(students[0].id, courses[0].id);
    const result = storage.remove('students', students[0].id);
    expect(result.error).toBe('Cannot delete student: enrolled in a course');
  });
});

describe('Storage - Enrollment operations', () => {
  test('should enroll a student in a course', () => {
    const students = storage.list('students');
    const courses = storage.list('courses');
    const result = storage.enroll(students[0].id, courses[0].id);
    expect(result.success).toBe(true);
  });

  test('should not enroll student in non-existent course', () => {
    const students = storage.list('students');
    const result = storage.enroll(students[0].id, 999);
    expect(result.error).toBe('Course not found');
  });

  test('should not enroll non-existent student', () => {
    const courses = storage.list('courses');
    const result = storage.enroll(999, courses[0].id);
    expect(result.error).toBe('Student not found');
  });

  test('should not allow duplicate enrollment', () => {
    const students = storage.list('students');
    const courses = storage.list('courses');
    storage.enroll(students[0].id, courses[0].id);
    const result = storage.enroll(students[0].id, courses[0].id);
    expect(result.error).toBe('Student already enrolled in this course');
  });

  test('should unenroll a student from a course', () => {
    const students = storage.list('students');
    const courses = storage.list('courses');
    storage.enroll(students[0].id, courses[0].id);
    const result = storage.unenroll(students[0].id, courses[0].id);
    expect(result.success).toBe(true);
  });

  test('should return error when unenrolling non-existent enrollment', () => {
    const students = storage.list('students');
    const courses = storage.list('courses');
    const result = storage.unenroll(students[0].id, courses[0].id);
    expect(result.error).toBe('Enrollment not found');
  });

  test('should get student courses', () => {
    const students = storage.list('students');
    const courses = storage.list('courses');
    storage.enroll(students[0].id, courses[0].id);
    storage.enroll(students[0].id, courses[1].id);
    const studentCourses = storage.getStudentCourses(students[0].id);
    expect(studentCourses.length).toBe(2);
  });

  test('should get course students', () => {
    const students = storage.list('students');
    const courses = storage.list('courses');
    storage.enroll(students[0].id, courses[0].id);
    storage.enroll(students[1].id, courses[0].id);
    const courseStudents = storage.getCourseStudents(courses[0].id);
    expect(courseStudents.length).toBe(2);
  });
});

describe('Storage - Reset and seed', () => {
  test('should reset storage', () => {
    storage.reset();
    expect(storage.list('students').length).toBe(0);
    expect(storage.list('courses').length).toBe(0);
  });

  test('should seed initial data', () => {
    storage.reset();
    storage.seed();
    expect(storage.list('students').length).toBe(3);
    expect(storage.list('courses').length).toBe(3);
  });
});
