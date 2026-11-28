
import { defineStore } from 'pinia'
import { ref } from 'vue'

const API_URL = import.meta.env.DEV
  ? 'http://localhost:3000'
  : ''

export const useManagementStore = defineStore('management', () => {
  // Shared state
  const students = ref([])
  const courses = ref([])
  const enrollments = ref([])
  const loading = ref(false)
  const error = ref('')

  // =====================================
  // API REQUEST HELPER
  // =====================================

  async function request(endpoint, options = {}) {
    const response = await fetch(
      `${API_URL}/api${endpoint}`,
      options
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Request failed.')
    }

    return data
  }

  // =====================================
  // STUDENT MANAGEMENT
  // =====================================

  // Load all students from MongoDB
  async function fetchStudents() {
    students.value = await request('/students')
  }

  // Search for a student by name
  async function findStudent(name) {
    return await request('/find-student', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: name.trim()
      })
    })
  }

  // Add a new student
  async function addStudent(student) {
    const result = await request('/add-student', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(student)
    })

    await fetchStudents()

    return result
  }

  // Delete a student by name
  async function deleteStudent(name) {
    const result = await request('/delete-student', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name })
    })

    // Refresh students and enrollments
    await Promise.all([
      fetchStudents(),
      fetchEnrollments()
    ])

    return result
  }

  // =====================================
  // COURSE MANAGEMENT
  // =====================================

  // Load all courses
  async function fetchCourses() {
    courses.value = await request('/courses')
  }

  // Add a new course
  async function addCourse(course) {
    const result = await request('/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(course)
    })

    await fetchCourses()

    return result
  }

  // Delete a course
  async function deleteCourse(courseId) {
    const result = await request(
      `/courses/${encodeURIComponent(courseId)}`,
      {
        method: 'DELETE'
      }
    )

    // Refresh courses and enrollments
    await Promise.all([
      fetchCourses(),
      fetchEnrollments()
    ])

    return result
  }

  // =====================================
  // ENROLLMENT MANAGEMENT
  // =====================================

  // Load all enrollments
  async function fetchEnrollments() {
    enrollments.value = await request('/enrollments')
  }

  // Enroll a student in a course
  async function addEnrollment(studentId, courseId) {
    const result = await request('/enrollments', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        studentId,
        courseId
      })
    })

    await fetchEnrollments()

    return result
  }

  // Delete an enrollment
  async function deleteEnrollment(enrollmentId) {
    const result = await request(
      `/enrollments/${encodeURIComponent(enrollmentId)}`,
      {
        method: 'DELETE'
      }
    )

    await fetchEnrollments()

    return result
  }

  // =====================================
  // REFRESH ALL SHARED DATA
  // =====================================

  async function refreshAll() {
    loading.value = true
    error.value = ''

    try {
      await Promise.all([
        fetchStudents(),
        fetchCourses(),
        fetchEnrollments()
      ])
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  return {
    // Shared state
    students,
    courses,
    enrollments,
    loading,
    error,

    // Student actions
    fetchStudents,
    findStudent,
    addStudent,
    deleteStudent,

    // Course actions
    fetchCourses,
    addCourse,
    deleteCourse,

    // Enrollment actions
    fetchEnrollments,
    addEnrollment,
    deleteEnrollment,

    // Shared refresh
    refreshAll
  }
})
