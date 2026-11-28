
<script setup>
import { ref } from 'vue'

// Existing Express backend
const API_URL = 'http://localhost:3000'

// Reactive state
const searchName = ref('')
const student = ref(null)

const newStudent = ref({
  name: '',
  id: '',
  phone: '',
  zip: ''
})

const loading = ref(false)
const message = ref('')
const error = ref('')

// Search for a student
async function searchStudent() {
  message.value = ''
  error.value = ''
  student.value = null

  if (!searchName.value.trim()) {
    error.value = 'Please enter a student name.'
    return
  }

  loading.value = true

  try {
    const response = await fetch(`${API_URL}/find-student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: searchName.value.trim()
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Student not found.')
    }

    student.value = data
    message.value = 'Student found successfully.'
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Add a new student
async function addStudent() {
  message.value = ''
  error.value = ''

  const values = {
    name: newStudent.value.name.trim(),
    id: newStudent.value.id.trim(),
    phone: newStudent.value.phone.trim(),
    zip: newStudent.value.zip.trim()
  }

  if (Object.values(values).some(value => !value)) {
    error.value = 'Please complete all student fields.'
    return
  }

  loading.value = true

  try {
    const response = await fetch(`${API_URL}/add-student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(values)
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to add student.')
    }

    message.value = 'Student added successfully!'
    student.value = data.student
    searchName.value = values.name

    newStudent.value = {
      name: '',
      id: '',
      phone: '',
      zip: ''
    }
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}

// Delete the displayed student
async function deleteStudent() {
  if (!student.value) return

  const confirmed = window.confirm(
    `Are you sure you want to delete ${student.value.name}?`
  )

  if (!confirmed) return

  message.value = ''
  error.value = ''
  loading.value = true

  try {
    const response = await fetch(`${API_URL}/delete-student`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name: student.value.name
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Failed to delete student.')
    }

    message.value = 'Student deleted successfully.'
    student.value = null
  } catch (err) {
    error.value = err.message
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="students-page">
    <h2>Students</h2>

    <!-- Search Student -->
    <div class="section">
      <h3>Search for a Student</h3>

      <form @submit.prevent="searchStudent">
        <label for="searchName">Student Name:</label>

        <input
          id="searchName"
          v-model="searchName"
          type="text"
          placeholder="Enter student name"
          required
        />

        <button type="submit" :disabled="loading">
          Search
        </button>
      </form>
    </div>

    <!-- Add Student -->
    <div class="section">
      <h3>Add a Student</h3>

      <form @submit.prevent="addStudent" class="student-form">
        <label for="studentName">Name:</label>
        <input
          id="studentName"
          v-model="newStudent.name"
          type="text"
          required
        />

        <label for="studentId">ID:</label>
        <input
          id="studentId"
          v-model="newStudent.id"
          type="text"
          required
        />

        <label for="studentPhone">Phone:</label>
        <input
          id="studentPhone"
          v-model="newStudent.phone"
          type="text"
          required
        />

        <label for="studentZip">ZIP:</label>
        <input
          id="studentZip"
          v-model="newStudent.zip"
          type="text"
          required
        />

        <button type="submit" :disabled="loading">
          Add Student
        </button>
      </form>
    </div>

    <!-- Feedback -->
    <p v-if="loading" role="status">Loading...</p>

    <p v-if="message" class="success" role="status">
      {{ message }}
    </p>

    <p v-if="error" class="error" role="alert">
      {{ error }}
    </p>

    <!-- Student Results -->
    <div class="section">
      <h3>Result:</h3>

      <table v-if="student">
        <thead>
          <tr>
            <th>Name</th>
            <th>ID</th>
            <th>Phone</th>
            <th>ZIP</th>
            <th>Action</th>
          </tr>
        </thead>

        <tbody>
          <tr>
            <td>{{ student.name }}</td>
            <td>{{ student.id }}</td>
            <td>{{ student.phone }}</td>
            <td>{{ student.zip }}</td>
            <td>
              <button
                type="button"
                @click="deleteStudent"
                :disabled="loading"
              >
                Delete
              </button>
            </td>
          </tr>
        </tbody>
      </table>

      <p v-else>No student selected.</p>
    </div>
  </section>
</template>

<style scoped>
.students-page {
  max-width: 800px;
  margin: 0 auto;
}

.section {
  margin: 30px 0;
}

.student-form {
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
}

.error {
  color: #f87171;
}
</style>
