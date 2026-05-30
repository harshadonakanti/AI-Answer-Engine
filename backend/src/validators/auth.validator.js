import { body, validationResult } from "express-validator";

const validate = async(req, res, next) => {
    const errors = validationResult(req);

    if (errors.isEmpty()) {
    return   next();
    }
    return res.status(400).json({
      message: errors.array(),
    });
  }

export const registerValidator = [
  body("username").isString().withMessage("Username should be in String"),
  body("email").isEmail().withMessage("email should have proper email address"),
  body("password")
    .isString()
    .isLength({ min: 8, max: 64 })
    .withMessage("Password length should be between 8 and 64 characters"),
    validate
  
];

export const loginValidator = [
  body("email").trim().isEmail().withMessage("email should have proper email address").notEmpty().withMessage("Email is Required"),
  body("password").notEmpty().withMessage("Password is Required"),
  validate
]
