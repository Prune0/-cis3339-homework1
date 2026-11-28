
<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useManagementStore } from '../stores/management'

// Connect to the shared Pinia store
const managementStore = useManagementStore()

// Reactive courses from Pinia
const { courses } = storeToRefs(managementStore)

// Form data
const newCourse = ref({
  courseId: '',
  courseName: ''
})

// Local UI state
const loading = ref(false)
const message = ref('')
const error = ref('')

// Load courses from MongoDB through Pinia
async function loadCourses() {
  loading.value = true
  error.value = ''

  try {
    await managementStore.fetchCourses()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Add a new course
async function addCourse() {
  message.value = ''
  error.value = ''

  const courseId = newCourse.value.courseId.trim()
  const courseName = newCourse.value.courseName.trim()

  if (!courseId || !courseName) {
    error.value = 'Please complete all course fields.'
    return
  }

  loading.value = true

  try {
    // Add the course through the Pinia store
    await managementStore.addCourse({
      courseId,
      courseName
    })

    message.value = 'Course added successfully!'

    // Clear form fields
    newCourse.value = {
      courseId: '',
      courseName: ''
    }

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Delete a course
async function deleteCourse(course) {
  const confirmed = window.confirm(
    `Are you sure you want to delete ${course.courseName}? ` +
    'All associated enrollments will also be removed.'
  )

  if (!confirmed) return

  message.value = ''
  error.value = ''
  loading.value = true

  try {
    // Delete through the shared Pinia store
    await managementStore.deleteCourse(course.courseId)

    message.value = 'Course deleted successfully.'

  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Load courses when the page opens
onMounted(() => {
  loadCourses()
})
</script>

<template>
  <section class="courses-page">
    <h2>Courses</h2>

    <!-- Add Course Section -->
    <div class="section">
      <h3>Add a Course</h3>

      <form
        class="course-form"
        @submit.prevent="addCourse"
      >
        <label for="courseId">Course ID:</label>

        <input
          id="courseId"
          v-model="newCourse.courseId"
          type="text"
          placeholder="Example: CIS3339"
          required
        />

        <label for="courseName">Course Name:</label>

        <input
          id="courseName"
          v-model="newCourse.courseName"
          type="text"
          placeholder="Enter course name"
          required
        />

        <button
          type="submit"
          :disabled="loading"
        >
          Add Course
        </button>
      </form>
    </div>

    <!-- Loading Message -->
    <p
      v-if="loading"
      class="status"
      role="status"
    >
      Loading...
    </p>

    <!-- Success Message -->
    <p
      v-if="message"
      class="success"
      role="status"
    >
      {{ message }}
    </p>

    <!-- Error Message -->
    <p
      v-if="error"
      class="error"
      role="alert"
    >
      {{ error }}
    </p>

    <!-- Course List Section -->
    <div class="section">
      <h3>Course List</h3>

      <button
        type="button"
        @click="loadCourses"
        :disabled="loading"
      >
        Refresh Courses
      </button>

      <div class="table-container">
        <table v-if="courses.length > 0">
          <thead>
            <tr>
              <th>Course ID</th>
              <th>Course Name</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="course in courses"
              :key="course._id"
            >
              <td>{{ course.courseId }}</td>

              <td>{{ course.courseName }}</td>

              <td>
                <button
                  type="button"
                  @click="deleteCourse(course)"
                  :disabled="loading"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty Course List -->
      <p
        v-if="!loading && !error && courses.length === 0"
        class="empty-message"
      >
        No courses available.
      </p>
    </div>
  </section>
</template>

<style scoped>
.courses-page {
  max-width: 800px;
  margin: 0 auto;
}

.section {
  margin: 30px 0;
}

.course-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 350px;
  margin: 0 auto;
}

input {
  padding: 8px;
  border-radius: 4px;
  border: 1px solid #777;
}

button {
  padding: 8px 14px;
  cursor: pointer;
  margin: 5px;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
}

th,
td {
  border: 1px solid #777;
  padding: 10px;
  text-align: center;
}

.success {
  color: #4ade80;
  margin: 15px 0;
}

.error {
  color: #f87171;
  margin: 15px 0;
}

.status,
.empty-message {
  margin-top: 15px;
}
</style>
