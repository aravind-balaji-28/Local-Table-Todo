import axios from "axios";
import { useEffect, useState } from "react";
import { Table, Modal, ModalHeader, ModalBody } from "reactstrap";

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [editId, setEditId] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isComplete: false,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(1);
  const limit = 5;
  const [data, setData] = useState([]);

  useEffect(() => {
    fetchList();
  }, [currentPage]);

  const fetchList = async () => {
    let response = await axios.get(
      `http://localhost:4000/todoList?page=${currentPage}&&limit=${limit}`,
    );
    setData(response.data.data.result);
    setTotalCount(response.data.data.totalCount);
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (editId !== "") {
      let response = await axios.put(
        `http://localhost:4000/editTodo/${editId}`,
        formData,
      );
      if (response.data.status) {
        setIsOpen(false);
        setData((prev) => {
          return prev.map((item) => {
            if (item._id === response.data.data._id) {
              return response.data.data;
            } else {
              return item;
            }
          });
        });
      }
    } else {
      let response = await axios.post(
        "http://localhost:4000/addTodo",
        formData,
      );
      if (response.data.status) {
        setIsOpen(false);
        fetchList();
      }
    }
  };
  const handleEdit = async (item) => {
    setFormData({
      title: item.title,
      description: item.description,
      isComplete: item.isComplete,
    });
    setIsOpen(true);
  };
  const handleDelete = async (id) => {
    let response = await axios.delete(`http://localhost:4000/deleteTodo/${id}`);
    if (response.data.status) {
      setData((prev) => {
        return prev.filter((item) => {
          if (item._id !== response.data.data._id) {
            return item;
          }
        });
      });
    }
  };

  return (
    <>
      <div className="d-flex justify-content-end p-3">
        <button
          className="btn btn-sm btn-info"
          onClick={() => {
            setIsOpen(true);
            setFormData({
              title: "",
              description: "",
              isComplete: false,
            });
          }}
        >
          Add
        </button>
      </div>
      <Table>
        <thead>
          <tr>
            <th>S.no</th>
            <th>Title</th>
            <th>Description</th>
            <th>Status</th>
            <th>Edit</th>
            <th>Delete</th>
          </tr>
        </thead>
        <tbody>
          {data.length > 0 &&
            data.map((item, index) => {
              return (
                <>
                  <tr key={item._id}>
                    <td>{index + 1}</td>
                    <td>{item.title}</td>
                    <td>{item.description}</td>
                    <td>
                      {item.isComplete === true ? "Complete" : "Incomplete"}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-warning"
                        onClick={() => {
                          handleEdit(item);
                          setEditId(item._id);
                        }}
                      >
                        Edit
                      </button>
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-danger"
                        onClick={() => {
                          handleDelete(item._id);
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                </>
              );
            })}
        </tbody>
      </Table>

      <div className="d-flex gap-2 justify-content-end">
        <button
          className="btn btn-sm btn-primary"
          onClick={(e) => {
            setCurrentPage((prev) => prev - 1);
          }}
          disabled={currentPage === 1}
        >
          Prev
        </button>
        <div>{`Page ${currentPage} of ${totalCount}`}</div>
        <button
          className="btn btn-sm btn-primary"
          onClick={(e) => {
            setCurrentPage((prev) => prev + 1);
          }}
          disabled={currentPage === totalCount}
        >
          Next
        </button>
      </div>
      {isOpen && (
        <Modal isOpen={isOpen}>
          <ModalHeader> {editId === "" ? "Add Todo" : "Edit Todo"}</ModalHeader>
          <ModalBody>
            <form>
              <input
                type="text"
                name="title"
                className="form-control"
                value={formData.title}
                onChange={(e) => {
                  setFormData((prev) => {
                    return { ...prev, title: e.target.value };
                  });
                }}
              />
              <input
                type="text"
                name="description"
                className="form-control"
                value={formData.description}
                onChange={(e) => {
                  setFormData((prev) => {
                    return { ...prev, description: e.target.value };
                  });
                }}
              />

              <select
                className="form-control"
                defaultValue={formData.isComplete ? "complete" : "incomplete"}
                onChange={(e) => {
                  setFormData((prev) => {
                    return {
                      ...prev,
                      isComplete: e.target.value === "complete" ? true : false,
                    };
                  });
                }}
              >
                <option value="complete">Complete</option>
                <option value="incomplete">Incomplete</option>
              </select>
              <button
                className="btn btn-sm btn-warning"
                onClick={() => {
                  setIsOpen(false);
                }}
              >
                Cancel
              </button>
              <button
                className="btn btn-sm btn-success"
                type="submit"
                onClick={(e) => {
                  handleSubmit(e);
                }}
              >
                Submit
              </button>
            </form>
          </ModalBody>
        </Modal>
      )}
    </>
  );
}

export default App;
