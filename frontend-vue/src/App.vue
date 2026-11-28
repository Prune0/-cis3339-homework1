
<template>
  <div class="app">
    <header>
      <h1>Student Management System</h1>
      <p>CIS 3339 Homework 1</p>

      <nav>
        <RouterLink to="/students">Students</RouterLink>
        <RouterLink to="/courses">Courses</RouterLink>
        <RouterLink to="/enrollments">Enrollments</RouterLink>
      </nav>
    </header>

    <main>
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px;
}

header {
  margin-bottom: 32px;
}

h1 {
  margin-bottom: 4px;
}

nav {
  display: flex;
  gap: 20px;
  margin-top: 20px;
}

nav a {
  color: #2563eb;
  text-decoration: none;
  font-weight: 600;
}

nav a.router-link-active {
  color: #166534;
  text-decoration: underline;
}

main {
  padding-top: 16px;
}
</style>
