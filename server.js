const express =require('express');
const app =express();
const db = require('./config/db');

const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');

const PORT = process.env.PORT || 5000;


const swaggerOptions = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Employee Management API",
            version: "1.0.0",
            description: "My first employee management backend project"
        },
        servers: [
            {
                url: `http://localhost:${PORT}`
            }
        ]
    },
    apis: ["./server.js"]
};
db.query("SELECT* FROM employees", (err, results) => {
    if (err) {
        console.error("Error fetching employees from database:", err);
        return;
    }
       console.log('Employees from database:', results);
})
const swaggerDocs = swaggerJsdoc(swaggerOptions);

app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

/**
 * @swagger
 * /api/employees:
 *   get:
 *     summary: Get home route
 *     description: Retrieves the home route.
 *     responses:
 *       200:
 *         description: Successfully retrieved home route.
 */

app.get('/', (req,res) => {
    res.send(" My First Backend Api is working");
});

/**
 * @swagger
 * /api/employees:
 *   get:
 *     summary: Get all employees
 *     description: Retrieves the list of all employees.
 *     responses:
 *       200:
 *         description: Successfully retrieved employees.
 */

app.get('/api/employees' , (req,res) =>{
  db.query("SELECT * FROM employees", (err, results) => {
    if (err) {
        console.error("Error fetching employees from database:", err);
        return res.status(500).json({ message: "Internal server error" });
    }
    res.status(200).json({
        message : "Successfully retrieved employees",
        data:results
    });
})
})
/**
 * @swagger
 * /api/employees:
 *   post:
 *     summary: Add a new employee
 *     description: Creates a new employee using the provided information.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - department
 *               - salary
 *             properties:
 *               name:
 *                 type: string
 *                 example: Rahul Sharma
 *               email:
 *                 type: string
 *                 example: rahul@gmail.com
 *               department:
 *                 type: string
 *                 example: IT
 *               salary:
 *                 type: number
 *                 example: 35000
 *     responses:
 *       200:
 *         description: Employee data received successfully.
 */
app.post('/api/employees' , (req,res) =>{
    
    if (
    !req.body.name ||
    typeof req.body.name !== "string" ||
    !req.body.name.trim()
) {
    return res.status(400).json({
        message: "Employee name is required"
    });
}

if (
    !req.body.email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email)
) {
    return res.status(400).json({
        message: "Please enter a valid email"
    });
}

if (
    !req.body.department ||
    typeof req.body.department !== "string" ||
    !req.body.department.trim()
) {
    return res.status(400).json({
        message: "Department is required"
    });
}

if (
    req.body.salary === undefined ||
    req.body.salary === null ||
    req.body.salary === "" ||
    !Number.isFinite(Number(req.body.salary)) ||
    Number(req.body.salary) < 0
) {
    return res.status(400).json({
        message: "Please enter a valid salary"
    });
}
    db.query("INSERT INTO employees (name, email, department, salary) VALUES (?, ?, ?, ?)", [req.body.name, req.body.email, req.body.department, req.body.salary], (err, results) => {
        if (err) {
            console.error("Error inserting employee into database:", err);
            return res.status(500).json({ message: "Internal server error" });
        }
        res.status(201).json({
            message: "Employee added successfully",
            data: results.insertId
        });
    });
});

app.get('/api/employees/:id' ,(req,res) =>{
    const {id} =req.params;
    const sql = "SELECT * FROM employees WHERE id = ?"; 
  
   db.query(sql,[id], (err, results) => {
    if(err){
        return res.status(500).json({
            success: false,
            message: "failed to retrieve employee",
        })
    }
    if (results.length === 0) {
        return res.status(404).json({
            success: false,
            message: "Employee not found"
        });
    }
    res.status(200).json({
        success: true,
        data: results[0]
    });
   })
})
/**
 * @swagger
 * /api/employees/{id}:
 *   get:
 *     summary: Get employee by ID
 *     description: Retrieves one employee using their ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Employee ID
 *     responses:
 *       200:
 *         description: Employee retrieved successfully.
 *       404:
 *         description: Employee not found.
 */
app.put('/api/employees/:id' ,(req,res) =>{
   const {id} =req.params;
   if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
        success: false,
        message: "Employee ID must be a positive integer"
    });
}
   const sql = "UPDATE employees SET name = ?, email = ?, department = ?, salary = ? WHERE id = ?";
   
    
    if (
    !req.body.name ||
    typeof req.body.name !== "string" ||
    !req.body.name.trim()
) {
    return res.status(400).json({
        message: "Employee name is required"
    });
}

if (
    !req.body.email ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email)
) {
    return res.status(400).json({
        message: "Please enter a valid email"
    });
}

if (
    !req.body.department ||
    typeof req.body.department !== "string" ||
    !req.body.department.trim()
) {
    return res.status(400).json({
        message: "Department is required"
    });
}

if (
    req.body.salary === undefined ||
    req.body.salary === null ||
    req.body.salary === "" ||
    !Number.isFinite(Number(req.body.salary)) ||
    Number(req.body.salary) < 0
) {
    return res.status(400).json({
        message: "Please enter a valid salary"
    });
}
db.query(sql,[req.body.name, req.body.email, req.body.department, req.body.salary, id], (err, results) => {
    if(err){
        console.error("Error fetching employee from database:", err);
        return res.status(500).json ({
            success: false,
            message: "failed to retrieve employee",
           
        })
    }
    if (results.affectedRows === 0) {
    return res.status(404).json({
        success: false,
        message: "Employee not found"
    });
}
    res.status(200).json({
        success: true,
        data: "Employee information updated successfully"
    });
   })
  
})
/**
 * @swagger
 * /api/employees/{id}:
 *   put:
 *     summary: Update an employee
 *     description: Updates an existing employee using their ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - department
 *               - salary
 *             properties:
 *               name:
 *                 type: string
 *                 example: Rahul Sharma
 *               email:
 *                 type: string
 *                 example: rahul@gmail.com
 *               department:
 *                 type: string
 *                 example: IT
 *               salary:
 *                 type: number
 *                 example: 45000
 *     responses:
 *       200:
 *         description: Employee updated successfully.
 *       404:
 *         description: Employee not found.
 */


app.patch('/api/employees/:id', (req, res) => {

const { id } = req.params;
if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
        success: false,
        message: "Employee ID must be a positive integer"
    });
}
const sql = "UPDATE employees SET ? WHERE id = ?";

   if (
    !req.body ||
    typeof req.body !== "object" ||
    Array.isArray(req.body) ||
    Object.keys(req.body).length === 0
) {
    return res.status(400).json({
        message: "Please provide at least one field to update"
    });
}
if ("name" in req.body) {
    if (
        typeof req.body.name !== "string" ||
        !req.body.name.trim()
    ) {
        return res.status(400).json({
            message: "Employee name is required"
        });
    }
}

// Validate email only if it is provided
if ("email" in req.body) {
    if (
        typeof req.body.email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(req.body.email)
    ) {
        return res.status(400).json({
            message: "Please enter a valid email"
        });
    }
}

// Validate department only if it is provided
if ("department" in req.body) {
    if (
        typeof req.body.department !== "string" ||
        !req.body.department.trim()
    ) {
        return res.status(400).json({
            message: "Department is required"
        });
    }
}

// Validate salary only if it is provided
if ("salary" in req.body) {
    if (
        req.body.salary === "" ||
        req.body.salary === null ||
        !Number.isFinite(Number(req.body.salary)) ||
        Number(req.body.salary) < 0
    ) {
        return res.status(400).json({
            message: "Please enter a valid salary"
        });
    }
}

   
if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
        message: "Please provide at least one field to update"
    });
}
const allowedFields =["name", "email", "department", "salary"];
const invalidFields = Object.keys(req.body).filter(field => !allowedFields.includes(field));
    if (invalidFields.length > 0) {
        return res.status(400).json({
            message: "Invalid fields provided",
            invalidFields
        });
    }
    db.query(sql, [req.body, id], (err, results) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: "unable to update employee information",
            });
        }
        if (results.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Employee not found"
            });

          
        }
          res.status(200).json({
                success: true,
                data: "Employee information updated successfully"
            });
    })
    
});
/**
 * @swagger
 * /api/employees/{id}:
 *   patch:
 *     summary: Update an employee
 *     description: Updates an existing employee using their ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Rahul Sharma
 *               email:
 *                 type: string
 *                 example: rahul@gmail.com
 *               department:
 *                 type: string
 *                 example: IT
 *               salary:
 *                 type: number
 *                 example: 45000
 *     responses:
 *       200:
 *         description: Employee updated successfully.
 *       404:
 *         description: Employee not found.
 */
app.delete('/api/employees/:id' ,(req,res) =>{
  const {id} =req.params;
  if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
    return res.status(400).json({
        success: false,
        message: "Employee ID must be a positive integer"
    });
}
  const sql = "DELETE FROM employees WHERE id = ?";

  db.query(sql,[id], (err, results) => {
    if (err) {
        return res.status(400).json({
            success: false,
            message: "Failed to delete employee",
        });
    }
    if (results.affectedRows === 0) {
        return res.status(404).json({
            success: false,
            message: "Employee not found"
        });
    }
    res.status(200).json({
        success: true,
        message: "Employee deleted successfully"
    });
}) })
/**
 * @swagger
 * /api/employees/{id}:
 *   delete:
 *     summary: Delete an employee
 *     description: Deletes an employee using their ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Employee deleted successfully.
 *       404:
 *         description: Employee not found.
 */
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
});