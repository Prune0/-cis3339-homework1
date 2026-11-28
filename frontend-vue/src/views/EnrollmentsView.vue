
<script setup>
import { ref, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useManagementStore } from '../stores/management'

// Express backend
const API_URL = import.meta.env.DEV
  ? 'http://localhost:3000'
  : ''

// Connect to the shared Pinia store
const managementStore = useManagementStore()

// Shared reactive state from Pinia
const { students, courses, enrollments } =
  storeToRefs(managementStore)

// Local form state
const selectedStudentId = ref('')
const selectedCourseId = ref('')
const rosterCourseId = ref('')

// Course roster data
const roster = ref([])

// Local UI state
const loading = ref(false)
const message = ref('')
const error = ref('')

// =====================================
// LOAD DATA
// =====================================

async function loadData() {
  loading.value = true
  error.value = ''

  try {
    await managementStore.refreshAll()
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// =====================================
// ADD ENROLLMENT
// =====================================

async function addEnrollment() {
  message.value = ''
  error.value = ''

  if (!selectedStudentId.value || !selectedCourseId.value) {
    error.value = 'Please select a student and a course.'
    return
  }

  loading.value = true

  try {
    await managementStore.addEnrollment(
      selectedStudentId.value,
      selectedCourseId.value
    )

    message.value = 'Student enrolled successfully!'

    // Reset dropdown selections
    selectedStudentId.value = ''
    selectedCourseId.value = ''

    // Refresh selected course roster
    if (rosterCourseId.value) {
      await loadRoster()
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// =====================================
// DELETE ENROLLMENT
// =====================================

async function deleteEnrollment(enrollment) {
  const confirmed = window.confirm(
    'Are you sure you want to remove this enrollment?'
  )

  if (!confirmed) return

  message.value = ''
  error.value = ''
  loading.value = true

  try {
    await managementStore.deleteEnrollment(
      enrollment._id
    )

    message.value = 'Enrollment deleted successfully.'

    // Refresh selected course roster
    if (rosterCourseId.value) {
      await loadRoster()
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// =====================================
// COURSE ROSTER
// =====================================

async function loadRoster() {
  error.value = ''
  roster.value = []

  if (!rosterCourseId.value) {
    return
  }

  loading.value = true

  try {
    const response = await fetch(
      `${API_URL}/api/courses/${
        encodeURIComponent(rosterCourseId.value)
      }/roster`
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(
        data.error || 'Failed to load course roster.'
      )
    }

    roster.value = data.students || []
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// =====================================
// REFRESH ENROLLMENTS
// =====================================

async function refreshEnrollments() {
  message.value = ''

  await loadData()

  if (rosterCourseId.value && !error.value) {
    await loadRoster()
  }
}

// Load data when page opens
onMounted(() => {
  loadData()
})
</script>

<template>
  <section class="enrollments-page">
    <h2>Enrollments</h2>

    <!-- Add Enrollment Section -->
    <div class="section">
      <h3>Enroll a Student</h3>

      <form
        class="enrollment-form"
        @submit.prevent="addEnrollment"
      >
        <label for="studentSelect">
          Student:
        </label>

        <select
          id="studentSelect"
          v-model="selectedStudentId"
          required
        >
          <option value="">
            Select a student
          </option>

          <option
            v-for="student in students"
            :key="student._id"
            :value="student.id"
          >
            {{ student.name }} ({{ student.id }})
          </option>
        </select>

        <label for="courseSelect">
          Course:
        </label>

        <select
          id="courseSelect"
          v-model="selectedCourseId"
          required
        >
          <option value="">
            Select a course
          </option>

          <option
            v-for="course in courses"
            :key="course._id"
            :value="course.courseId"
          >
            {{ course.courseId }} - {{ course.courseName }}
          </option>
        </select>

        <button
          type="submit"
          :disabled="
            loading ||
            !students.length ||
            !courses.length
          "
        >
          Enroll Student
        </button>
      </form>
    </div>

    <!-- Loading Message -->
    <p
      v-if="loading"
      role="status"
      class="status"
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

    <!-- Enrollment List Section -->
    <div class="section">
      <h3>Enrollment List</h3>

      <button
        type="button"
        @click="refreshEnrollments"
        :disabled="loading"
      >
        Refresh Enrollments
      </button>

      <div class="table-container">
        <table v-if="enrollments.length > 0">
          <thead>
            <tr>
              <th>Student</th>
              <th>Student ID</th>
              <th>Course ID</th>
              <th>Course Name</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="enrollment in enrollments"
              :key="enrollment._id"
            >
              <td>
                {{
                  enrollment.studentId?.name ||
                  'Unknown'
                }}
              </td>

              <td>
                {{
                  enrollment.studentId?.id ||
                  'N/A'
                }}
              </td>

              <td>
                {{
                  enrollment.courseId?.courseId ||
                  'N/A'
                }}
              </td>

              <td>
                {{
                  enrollment.courseId?.courseName ||
                  'Unknown'
                }}
              </td>

              <td>
                <button
                  type="button"
                  @click="deleteEnrollment(enrollment)"
                  :disabled="loading"
                >
                  Remove
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p
        v-if="
          !loading &&
          !error &&
          enrollments.length === 0
        "
        class="empty-message"
      >
        No enrollments available.
      </p>
    </div>

    <!-- Course Roster Section -->
    <div class="section">
      <h3>Course Roster</h3>

      <label for="rosterSelect">
        Select Course:
      </label>

      <select
        id="rosterSelect"
        v-model="rosterCourseId"
        @change="loadRoster"
      >
        <option value="">
          Select a course
        </option>

        <option
          v-for="course in courses"
          :key="course._id"
          :value="course.courseId"
        >
          {{ course.courseId }} - {{ course.courseName }}
        </option>
      </select>

      <div class="table-container">
        <table v-if="roster.length > 0">
          <thead>
            <tr>
              <th>Name</th>
              <th>Student ID</th>
              <th>Phone</th>
              <th>ZIP</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="student in roster"
              :key="student._id"
            >
              <td>{{ student.name }}</td>
              <td>{{ student.id }}</td>
              <td>{{ student.phone }}</td>
              <td>{{ student.zip }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <p
        v-if="
          rosterCourseId &&
          roster.length === 0 &&
          !loading &&
          !error
        "
        class="empty-message"
      >
        No students enrolled in this course.
      </p>
    </div>
  </section>
</template>

<style scoped>
.enrollments-page {
  max-width: 800px;
  margin: 0 auto;
}

.section {
  margin: 30px 0;
}

.enrollment-form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 350px;
  margin: 0 auto;
}

select {
  padding: 8px;
  border: 1px solid #777;
  border-radius: 4px;
  background: #383838;
  color: #f3f4f6;
  max-width: 100%;
}

button {
  padding: 8px 14px;
  margin: 5px;
  cursor: pointer;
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
