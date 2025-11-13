const request = require('supertest');
const app = require('../../src/app');

describe('Student-Course API integration', () => {
  beforeEach(() => {
    require('../../src/services/storage').reset();
    require('../../src/services/storage').seed();
  });

  // Tests existants
  test('GET /students should return seeded students', async () => {
    const res = await request(app).get('/students');
    expect(res.statusCode).toBe(200);
    expect(res.body.students.length).toBe(3);
    expect(res.body.students[0].name).toBe('Alice');
  });

  test('POST /students should create a new student', async () => {
    const res = await request(app)
      .post('/students')
      .send({ name: 'David', email: 'david@example.com' });
    expect(res.statusCode).toBe(201);
    expect(res.body.name).toBe('David');
  });

  test('POST /students should not allow duplicate email', async () => {
    const res = await request(app)
      .post('/students')
      .send({ name: 'Eve', email: 'alice@example.com' });
    expect(res.statusCode).toBe(400);
  });

  test('DELETE /courses/:id should delete a course even if students are enrolled', async () => {
    const courses = await request(app).get('/courses');
    const courseId = courses.body.courses[0].id;
    await request(app).post(`/courses/${courseId}/students/1`);
    const res = await request(app).delete(`/courses/${courseId}`);
    expect(res.statusCode).toBe(204);
  });

  // Nouveaux tests pour les étudiants
  describe('Students endpoints', () => {
    test('GET /students/:id should return a specific student', async () => {
      const res = await request(app).get('/students/1');
      expect(res.statusCode).toBe(200);
      expect(res.body.student.name).toBe('Alice');
    });

    test('GET /students/:id should return 404 for non-existent student', async () => {
      const res = await request(app).get('/students/999');
      expect(res.statusCode).toBe(404);
    });

    test('PUT /students/:id should update a student', async () => {
      const res = await request(app)
        .put('/students/1')
        .send({ name: 'Alice Updated' });
      expect(res.statusCode).toBe(200);
      expect(res.body.name).toBe('Alice Updated');
    });

    test('PUT /students/:id should return 404 for non-existent student', async () => {
      const res = await request(app)
        .put('/students/999')
        .send({ name: 'Test' });
      expect(res.statusCode).toBe(404);
    });

    test('DELETE /students/:id should delete a student', async () => {
      const res = await request(app).delete('/students/1');
      expect(res.statusCode).toBe(204);
    });

    test('DELETE /students/:id should return 404 for non-existent student', async () => {
      const res = await request(app).delete('/students/999');
      expect(res.statusCode).toBe(404);
    });

    test('POST /students should return 400 if name is missing', async () => {
      const res = await request(app)
        .post('/students')
        .send({ email: 'test@example.com' });
      expect(res.statusCode).toBe(400);
    });

    test('POST /students should return 400 if email is missing', async () => {
      const res = await request(app)
        .post('/students')
        .send({ name: 'Test' });
      expect(res.statusCode).toBe(400);
    });

    test('GET /students should support pagination', async () => {
      const res = await request(app).get('/students?page=1&limit=2');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(2);
      expect(res.body.total).toBe(3);
    });

    test('GET /students should support name filtering', async () => {
      const res = await request(app).get('/students?name=Alice');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(1);
      expect(res.body.students[0].name).toBe('Alice');
    });
  });

  // Nouveaux tests pour les cours
  describe('Courses endpoints', () => {
    test('GET /courses should return seeded courses', async () => {
      const res = await request(app).get('/courses');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(3);
    });

    test('GET /courses/:id should return a specific course', async () => {
      const res = await request(app).get('/courses/1');
      expect(res.statusCode).toBe(200);
      expect(res.body.course.title).toBe('Math');
    });

    test('GET /courses/:id should return 404 for non-existent course', async () => {
      const res = await request(app).get('/courses/999');
      expect(res.statusCode).toBe(404);
    });

    test('POST /courses should create a new course', async () => {
      const res = await request(app)
        .post('/courses')
        .send({ title: 'Chemistry', teacher: 'Dr. White' });
      expect(res.statusCode).toBe(201);
      expect(res.body.title).toBe('Chemistry');
    });

    test('POST /courses should return 400 if title is missing', async () => {
      const res = await request(app)
        .post('/courses')
        .send({ teacher: 'Dr. White' });
      expect(res.statusCode).toBe(400);
    });

    test('POST /courses should return 400 if teacher is missing', async () => {
      const res = await request(app)
        .post('/courses')
        .send({ title: 'Chemistry' });
      expect(res.statusCode).toBe(400);
    });

    test('PUT /courses/:id should update a course', async () => {
      const res = await request(app)
        .put('/courses/1')
        .send({ title: 'Advanced Math' });
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Advanced Math');
    });

    test('PUT /courses/:id should return 404 for non-existent course', async () => {
      const res = await request(app)
        .put('/courses/999')
        .send({ title: 'Test' });
      expect(res.statusCode).toBe(404);
    });

    test('DELETE /courses/:id should delete a course', async () => {
      const res = await request(app).delete('/courses/1');
      expect(res.statusCode).toBe(204);
    });

    test('DELETE /courses/:id should return 404 for non-existent course', async () => {
      const res = await request(app).delete('/courses/999');
      expect(res.statusCode).toBe(404);
    });

    test('GET /courses should support pagination', async () => {
      const res = await request(app).get('/courses?page=1&limit=2');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(2);
      expect(res.body.total).toBe(3);
    });

    test('GET /courses should support title filtering', async () => {
      const res = await request(app).get('/courses?title=Math');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(1);
    });
  });

  // Nouveaux tests pour les inscriptions
  describe('Enrollment endpoints', () => {
    test('POST /courses/:courseId/students/:studentId should enroll a student', async () => {
      const res = await request(app).post('/courses/1/students/1');
      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
    });

    test('POST /courses/:courseId/students/:studentId should return 400 for invalid course', async () => {
      const res = await request(app).post('/courses/999/students/1');
      expect(res.statusCode).toBe(400);
    });

    test('POST /courses/:courseId/students/:studentId should return 400 for invalid student', async () => {
      const res = await request(app).post('/courses/1/students/999');
      expect(res.statusCode).toBe(400);
    });

    test('DELETE /courses/:courseId/students/:studentId should unenroll a student', async () => {
      await request(app).post('/courses/1/students/1');
      const res = await request(app).delete('/courses/1/students/1');
      expect(res.statusCode).toBe(204);
    });

    test('DELETE /courses/:courseId/students/:studentId should return 404 for non-existent enrollment', async () => {
      const res = await request(app).delete('/courses/1/students/1');
      expect(res.statusCode).toBe(404);
    });

    test('GET /students/:id should include enrolled courses', async () => {
      await request(app).post('/courses/1/students/1');
      const res = await request(app).get('/students/1');
      expect(res.statusCode).toBe(200);
      expect(res.body.courses.length).toBe(1);
    });

    test('GET /courses/:id should include enrolled students', async () => {
      await request(app).post('/courses/1/students/1');
      const res = await request(app).get('/courses/1');
      expect(res.statusCode).toBe(200);
      expect(res.body.students.length).toBe(1);
    });
  });

  // Test 404 pour les routes non existantes
  test('should return 404 for non-existent routes', async () => {
    const res = await request(app).get('/non-existent-route');
    expect(res.statusCode).toBe(404);
  });
});
