import { Input } from "./Input";
import { useState, useEffect } from "react";
import { getAllStudents } from "../../../utils";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function AllStudents() {
  const getCSV = async () => {
    const hostel = JSON.parse(localStorage.getItem('hostel'))._id;
    const res = await fetch("http://localhost:3000/api/student/csv", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ hostel }),
    });
    const data = await res.json();
    if (data.success) {
      const link = document.createElement('a');
      link.href = "data:text/csv;charset=utf-8," + escape(data.csv);
      link.download = 'students.csv';
      link.click();
      toast.success(
        'CSV Downloaded Successfully!', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
      });
    } else {
      toast.error(
        data.errors[0].msg, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
      })
    }
  };
  const getAll = async () => {
    const data = await getAllStudents();
    setallStudents(data.students);
  };

  const [allStudents, setallStudents] = useState([]);

  const deleteStudent = async (id) => {
    const res = await fetch("http://localhost:3000/api/student/delete-student", {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id }),
    });
    const data = await res.json();
    if (data.success) {
      setallStudents(allStudents.filter((student) => student._id !== id));
      toast.success(
        'Student Deleted Successfully!', {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
        theme: "dark",
      })
    } else {
      toast.error(
        data.errors[0].msg, {
        position: "top-right",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
      })
    }
  };


  useEffect(() => {
    getAll();
  }, [allStudents.length]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    cms_id: "",
    room_no: "",
    batch: "",
    dept: "",
    course: "",
    email: "",
    father_name: "",
    contact: "",
    address: "",
    dob: "",
    aadhaar: "",
    hostel: "",
    user: ""
  });

  const handleEdit = (student) => {
    setFormData({
      id: student._id,
      name: student.name,
      cms_id: student.cms_id,
      room_no: student.room_no,
      batch: student.batch,
      dept: student.dept,
      course: student.course,
      email: student.email,
      father_name: student.father_name,
      contact: student.contact,
      address: student.address,
      dob: student.dob,
      aadhaar: student.aadhaar,
      hostel: student.hostel,
      user: student.user
    });
    setIsModalOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("http://localhost:3000/api/student/update-student", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Student Updated Successfully!", {
          position: "top-right",
          autoClose: 3000,
          theme: "dark",
        });
        setIsModalOpen(false);
        getAll(); // Refresh list
      } else {
        if (Array.isArray(data.errors)) {
          data.errors.forEach((err) => toast.error(err.msg, { theme: "dark" }));
        } else {
          toast.error(data.errors || "Update failed", { theme: "dark" });
        }
      }
    } catch (err) {
      console.error(err);
      toast.error("Server Error", { theme: "dark" });
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name.toLowerCase()]: e.target.value });
  };

  // Helper for Input component which expects a specific field object structure
  const getField = (name, type = "text", placeholder = "") => ({
    name,
    type,
    placeholder,
    req: true,
    value: formData[name.toLowerCase()] || "",
    onChange: (e) => setFormData({ ...formData, [name.toLowerCase()]: e.target.value })
  });

  return (
    <div className="w-full h-screen flex flex-col gap-5 items-center justify-center relative">
      <h1 className="text-white font-bold text-5xl">All Students</h1>
      <div className="w-96 flex justify-center">
        <button
          onClick={getCSV}
          className="px-20 py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold rounded-xl shadow-xl"
        >
          Download List
        </button>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="dark" />
      </div>
      <div className="bg-neutral-950 px-10 py-5 rounded-xl shadow-xl sm:w-[50%] sm:min-w-[500px] w-full mt-5 max-h-96 overflow-auto">
        <span className="text-white font-bold text-xl">All Students</span>
        <ul role="list" className="divide-y divide-gray-700 text-white">
          {allStudents.length === 0 ?
            "No Students Found"
            :
            allStudents.map((student) => (
              <li className="py-3 px-5 rounded sm:py-4 hover:bg-neutral-700 hover:scale-105 transition-all" key={student._id}>
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0 text-white">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={1.5}
                      stroke="currentColor"
                      className="w-6 h-6"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
                      />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate text-white">
                      {student.name}
                    </p>
                    <p className="text-sm truncate text-gray-400">
                      {student.cms_id} | Room: {student.room_no}
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button className="hover:underline hover:text-green-600 hover:scale-125 transition-all" onClick={() => handleEdit(student)}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-6 h-6"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
                        />
                      </svg>
                    </button>
                    <button className="hover:underline hover:text-red-500 hover:scale-125 transition-all" onClick={() => deleteStudent(student._id)}>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={1.5}
                        stroke="currentColor"
                        className="w-6 h-6"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              </li>
            ))}
        </ul>
      </div>

      {/* Edit Modal */}
      {isModalOpen && (
        <div className="absolute top-0 left-0 w-full h-full bg-black bg-opacity-80 flex justify-center items-center z-50">
          <div className="bg-neutral-900 p-10 rounded-lg shadow-xl w-[90%] max-w-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-3xl font-bold text-white mb-5">Edit Student</h2>
            <form onSubmit={handleUpdate} className="flex flex-col gap-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input field={getField("name")} />
                <Input field={getField("cms_id", "text", "CMS ID")} />
                <Input field={getField("room_no", "text", "Room No")} />
                <Input field={getField("batch")} />
                <Input field={getField("dept", "text", "Department")} />
                <Input field={getField("course")} />
                <Input field={getField("email", "email")} />
                <Input field={getField("father_name", "text", "Father Name")} />
                <Input field={getField("contact")} />
                <Input field={getField("address")} />
                <Input field={getField("dob", "date")} />
                <Input field={getField("aadhaar")} />
              </div>
              <div className="flex gap-4 mt-5">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
                >
                  Update
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AllStudents;
