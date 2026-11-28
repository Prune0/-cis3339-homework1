
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const Student = require('./models/Student');
const Course = require('./models/Course');
const Enrollment = require('./models/Enrollment');

const app = express();

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors());
app.use(express.json());

// Clean text input
function clean(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// Handle database errors
function handleError(error, res) {
  console.error(error);

  if (error.code === 11000) {
    return res.status(409).json({
      error: 'A record with that ID or enrollment already exists.'
    });
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({
      error: error.message
    });
  }

  return res.status(500).json({
    error: 'Internal server error'
  });
}

// ======================================
// STUDENT ROUTES
// ======================================

// Get all students
app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find()
      .sort({ name: 1 })
      .lean();

    res.json(students);
  } catch (error) {
    handleError(error, res);
  }
});

// Search for student by name
app.post('/api/find-student', async (req, res) => {
  try {
    const name = clean(req.body.name);

    if (!name) {
      return res.status(400).json({
        error: 'Student name is required'
      });
    }

    const student = await Student.findOne({ name }).lean();

    if (!student) {
      return res.status(404).json({
        error: 'Student not found'
      });
    }

    res.json(student);
  } catch (error) {
    handleError(error, res);
  }
});

// Add a new student
app.post('/api/add-student', async (req, res) => {
  try {
    const name = clean(req.body.name);
    const id = clean(req.body.id);
    const phone = clean(req.body.phone);
    const zip = clean(req.body.zip);

    if (!name || !id || !phone || !zip) {
      return res.status(400).json({
        error: 'All student fields are required'
      });
    }

    const student = await Student.create({
      name,
      id,
      phone,
      zip
    });

    res.status(201).json({
      message: 'Student added successfully',
      student
    });
  } catch (error) {
    handleError(error, res);
  }
});

// Delete a student
app.post('/api/delete-student', async (req, res) => {
  try {
    const name = clean(req.body.name);

    if (!name) {
      return res.status(400).json({
        error: 'Student name is required'
      });
    }

    const student = await Student.findOne({ name });

    if (!student) {
      return res.status(404).json({
        error: 'Student not found'
      });
    }

    // Delete associated enrollments
    await Enrollment.deleteMany({
      studentId: student._id
    });

    // Delete student
    await Student.deleteOne({
      _id: student._id
    });

    res.json({
      message: 'Student deleted successfully',
      student
    });
  } catch (error) {
    handleError(error, res);
  }
});

// ======================================
// COURSE ROUTES
// ======================================

// Get all courses
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find()
      .sort({ courseId: 1 })
      .lean();

    res.json(courses);
  } catch (error) {
    handleError(error, res);
  }
});

// Add a course
app.post('/api/courses', async (req, res) => {
  try {
    const courseId = clean(req.body.courseId);
    const courseName = clean(req.body.courseName);

    if (!courseId || !courseName) {
      return res.status(400).json({
        error: 'Course ID and name are required'
      });
    }

    const course = await Course.create({
      courseId,
      courseName
    });

    res.status(201).json({
      message: 'Course added successfully',
      course
    });
  } catch (error) {
    handleError(error, res);
  }
});

// Delete a course
app.delete('/api/courses/:courseId', async (req, res) => {
  try {
    const courseId = clean(req.params.courseId);

    const course = await Course.findOne({ courseId });

    if (!course) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }

    // Remove enrollments for this course
    await Enrollment.deleteMany({
      courseId: course._id
    });

    await Course.deleteOne({
      _id: course._id
    });

    res.json({
      message: 'Course and associated enrollments deleted',
      course
    });
  } catch (error) {
    handleError(error, res);
  }
});

// ======================================
// ENROLLMENT ROUTES
// ======================================

// List all enrollments
app.get('/api/enrollments', async (req, res) => {
  try {
    const enrollments = await Enrollment.find()
      .populate('studentId', 'name id phone zip')
      .populate('courseId', 'courseId courseName')
      .lean();

    res.json(enrollments);
  } catch (error) {
    handleError(error, res);
  }
});

// Enroll student in course
app.post('/api/enrollments', async (req, res) => {
  try {
    const studentId = clean(req.body.studentId);
    const courseId = clean(req.body.courseId);

    if (!studentId || !courseId) {
      return res.status(400).json({
        error: 'Student ID and Course ID are required'
      });
    }

    const student = await Student.findOne({ id: studentId });
    const course = await Course.findOne({ courseId });

    if (!student) {
      return res.status(404).json({
        error: 'Student not found'
      });
    }

    if (!course) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }

    const enrollment = await Enrollment.create({
      studentId: student._id,
      courseId: course._id
    });

    res.status(201).json({
      message: 'Student enrolled successfully',
      enrollment
    });
  } catch (error) {
    handleError(error, res);
  }
});

// View students enrolled in a course
app.get('/api/courses/:courseId/roster', async (req, res) => {
  try {
    const courseId = clean(req.params.courseId);

    const course = await Course.findOne({ courseId });

    if (!course) {
      return res.status(404).json({
        error: 'Course not found'
      });
    }

    const enrollments = await Enrollment.find({
      courseId: course._id
    })
      .populate('studentId', 'name id phone zip')
      .lean();

    res.json({
      course,
      students: enrollments
        .map(enrollment => enrollment.studentId)
        .filter(Boolean)
    });
  } catch (error) {
    handleError(error, res);
  }
});

// Delete an enrollment
app.delete('/api/enrollments/:id', async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        error: 'Invalid enrollment ID'
      });
    }

    const enrollment = await Enrollment.findByIdAndDelete(
      req.params.id
    );

    if (!enrollment) {
      return res.status(404).json({
        error: 'Enrollment not found'
      });
    }

    res.json({
      message: 'Enrollment deleted successfully'
    });
  } catch (error) {
    handleError(error, res);
  }
});

// Return JSON for unknown API endpoints
app.use('/api', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found'
  });
});

// ======================================
// VUE PRODUCTION FRONTEND
// ======================================

// Locate the built Vue frontend
const frontendDist = path.join(
  __dirname,
  '..',
  'frontend-vue',
  'dist'
);

// Serve Vue CSS, JavaScript, and static files
app.use(express.static(frontendDist));

// Support Vue Router navigation and refreshes
// Express 5 catch-all route
app.get('/{*splat}', (req, res) => {
  res.sendFile(path.join(frontendDist, 'index.html'));
});

// ======================================
// MONGODB CONNECTION AND SERVER STARTUP
// ======================================

async function startServer() {
  try {
    if (!MONGODB_URI) {
      throw new Error('MONGODB_URI is missing from .env');
    }

    await mongoose.connect(MONGODB_URI);

    // Ensure indexes are ready
    await Promise.all([
      Student.init(),
      Course.init(),
      Enrollment.init()
    ]);

    console.log('Connected to MongoDB successfully');

    app.listen(PORT, () => {
      console.log(
        `Server is running on http://localhost:${PORT}`
      );
    });
  } catch (error) {
    console.error('Server startup failed:', error);
    process.exit(1);
  }
}

startServer();
