const express = require("express");
const router = express.Router();
const Student = require("../models/student");
const { body, validationResult } = require("express-validator");
console.log("STUDENT ROUTES FILE LOADED");
const validateStudent = [
    body("name").notEmpty().withMessage("Name is required"),
    body("rollNumber").notEmpty().withMessage("Roll number is required"),
    body("email").isEmail().withMessage("Enter a valid email")
];
const validateStudentPatch = [
    body("name").optional().notEmpty().withMessage("Name cannot be empty"),
    body("rollNumber").optional().notEmpty().withMessage("Roll number cannot be empty"),
    body("email").optional().isEmail().withMessage("Enter a valid email")
];

const checkValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: errors.array()[0].msg
        });
    }

    next();
};

router.post("/", validateStudent, checkValidation, async (req, res) => {
    try {
        const student = await Student.create(req.body);
        res.status(201).json({
            success: true,
            data: student
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

router.get("/", async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page) || 1, 1);
        const limit = Math.max(parseInt(req.query.limit) || 10, 1);
        const skip = (page - 1) * limit;

        const filter = {};

        if (req.query.search) {
            filter.$or = [
                { name: { $regex: req.query.search, $options: "i" } },
                { rollNumber: { $regex: req.query.search, $options: "i" } },
                { email: { $regex: req.query.search, $options: "i" } }
            ];
        }

        let query = Student.find(filter);

        if (req.query.sort === "marks") {
            query = query.sort({ "marks.score": -1 });
        }

        const [students, total] = await Promise.all([
            query.skip(skip).limit(limit),
            Student.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            data: students,
            total: total,
            page: page,
            limit: limit,
            totalPages: Math.ceil(total / limit)
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});
router.get("/:id", async (req, res) => {
    try {
        const student = await Student.findById(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

       return res.status(200).json({
    success: true,
    data: student
});
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

router.put("/:id", validateStudent, checkValidation, async (req, res) => {
    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Student updated successfully",
            data: student
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        const student = await Student.findByIdAndDelete(req.params.id);

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Student deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});
router.patch("/:id", validateStudentPatch, checkValidation, async (req, res) => {
    console.log("PATCH ROUTE REACHED");

    try {
        const student = await Student.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!student) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Student updated successfully",
            data: student
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});
module.exports = router;