---
title: "SQL Injection Basics"
date: "2024-12-05"
summary: "Qué es SQL Injection y cómo prevenirlo."
author: "Lilith"
---

SQL Injection ocurre cuando una consulta SQL usa datos sin validación.

Ejemplo inseguro:

```sql
SELECT * FROM users WHERE username = '$input';
```

La solución es usar **consultas preparadas**.

