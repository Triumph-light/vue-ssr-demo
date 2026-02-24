<template>
  <div>Search: {{ q }}</div>
</template>
<script setup>
import { useQuery } from '../composables/useQuery'
const q = (useQuery().q || '')
</script>
