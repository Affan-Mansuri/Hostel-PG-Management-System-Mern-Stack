const { validationResult } = require('express-validator');
const { Invoice, MessOff, Student } = require('../models');
const { Mess_bill_per_day } = require('../constants/mess');

// @route   Generate api/invoice/generate
// @desc    Generate invoice
// @access  Public
exports.generateInvoices = async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array(), success });
    }
    const { hostel } = req.body;
    try {
        const students = await Student.find({ hostel });
        const studentIds = students.map(s => s._id);

        const invoices = await Invoice.find({
            student: { $in: studentIds },
            date: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) }
        });

        if (invoices.length === students.length && students.length > 0) {
            return res.status(400).json({ errors: 'Invoices already generated', success });
        }

        // get days in previous month
        let daysinlastmonth = new Date(new Date().getFullYear(), new Date().getMonth(), 0).getDate();
        let baseAmount = Mess_bill_per_day * daysinlastmonth;
        let count = 0;

        await Promise.all(students.map(async (student) => {
            // Check if invoice already exists for this student
            const existingInvoice = invoices.find(inv => inv.student.toString() === student._id.toString());
            if (existingInvoice) return;

            let amount = baseAmount;
            let messoff = await MessOff.find({ student: student._id });

            if (messoff) {
                messoff.forEach((messoffone) => {
                    if (messoffone.status === 'approved' && new Date(messoffone.return_date).getMonth() + 1 === new Date().getMonth()) {
                        let leaving_date = new Date(messoffone.leaving_date);
                        let return_date = new Date(messoffone.return_date);
                        let number_of_days = (return_date - leaving_date) / (1000 * 60 * 60 * 24);
                        amount -= Mess_bill_per_day * number_of_days;
                    }
                });
            }

            let invoice = new Invoice({
                student: student._id,
                amount
            });
            await invoice.save();
            count++;
        }));

        success = true;
        res.status(200).json({ success, count });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
}

// @route   GET api/invoice/getbyid
// @desc    Get all invoices
// @access  Public
exports.getInvoicesbyid = async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array(), success });
    }
    const { hostel } = req.body;
    try {
        let students = await Student.find({ hostel: hostel });
        let studentIds = students.map(student => student._id);
        let invoices = await Invoice.find({ student: { $in: studentIds } }).populate('student', ['name', 'room_no', 'cms_id']);
        success = true;
        res.status(200).json({ success, invoices });
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
}

// @route   GET api/invoice/student
// @desc    Get all invoices
// @access  Public
exports.getInvoices = async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array(), success });
    }
    const { student } = req.body;
    try {
        let invoices = await Invoice.find({ student: student });
        success = true;
        res.status(200).json({ success, invoices });
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
}

// @route   GET api/invoice/update
// @desc    Update invoice
// @access  Public
exports.updateInvoice = async (req, res) => {
    let success = false;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array(), success });
    }
    const { student, status } = req.body;
    try {
        let invoice = await Invoice.findOneAndUpdate({ student: student, date: { $gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) } }, { status: status });
        success = true;
        res.status(200).json({ success, invoice });
    }
    catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
}
