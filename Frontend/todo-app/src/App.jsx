import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  const limit = 5;

  const fetchList = async ({ queryKey }) => {
    const [, currentPage, limit] = queryKey;
    const response = await axios.get(
      `http://localhost:4000/todoList?page=${currentPage}&&limit=${limit}`,
    );
    return response.data.data;
  };

  const { data, isLoading, error } = useQuery({
    queryKey: ["todoList", currentPage, limit],
    queryFn: fetchList,
  });
  const queryClient = useQueryClient();

  const addTodoMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await axios.post(
        "http://localhost:4000/addTodo",
        formData,
      );
      return response.data;
    },
    onSuccess: () => {
      setIsOpen(false);
      setFormData({
        title: "",
        description: "",
        isComplete: false,
      });
      queryClient.invalidateQueries({
        queryKey: ["todoList"],
      });
    },
    onError: (error) => {
      console.log("add error", error);
    },
  });

  const editTodoMutation = useMutation({
    mutationFn: async ({ id, formData }) => {
      const response = await axios.put(
        `http://localhost:4000/editTodo/${id}`,
        formData,
      );
      return response.data;
    },
    onSuccess: () => {
      setIsOpen(false);
      setEditId("");
      queryClient.invalidateQueries({
        queryKey: ["todoList"],
      });
    },
    onError: (error) => {
      console.log("edit error", error);
    },
  });

  const deleteTodoMutation = useMutation({
    mutationFn: async (id) => {
      const response = await axios.delete(
        `http://localhost:4000/deleteTodo/${id}`,
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["todoList"],
      });
    },
    onError: (error) => {
      console.log("delete error: ", error);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editId) {
      editTodoMutation.mutate({
        id: editId,
        formData,
      });
    } else {
      addTodoMutation.mutate(formData);
    }
  };

  const handleDelete = (id) => {
    deleteTodoMutation.mutate(id);
  };

  const handleEdit = async (item) => {
    setFormData({
      title: item.title,
      description: item.description,
      isComplete: item.isComplete,
    });
    setIsOpen(true);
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
        {isLoading ? (
          <tr>
            <td colSpan={6} className="text-center py-4">
              Loading...
            </td>
          </tr>
        ) : (
          <tbody>
            {data?.result?.length > 0 &&
              data?.result.map((item, index) => {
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
        )}
      </Table>
      {data?.totalCount && (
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
          <div>{`Page ${currentPage} of ${data.totalCount}`}</div>
          <button
            className="btn btn-sm btn-primary"
            onClick={(e) => {
              setCurrentPage((prev) => prev + 1);
            }}
            disabled={currentPage === data.totalCount}
          >
            Next
          </button>
        </div>
      )}
      {isOpen && (
        <Modal isOpen={isOpen}>
          <ModalHeader> {editId === "" ? "Add Todo" : "Edit Todo"}</ModalHeader>
          <ModalBody>
            <form
              style={{ display: "flex", flexDirection: "column", gap: "1rem" }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                }}
              >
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
                        isComplete:
                          e.target.value === "complete" ? true : false,
                      };
                    });
                  }}
                >
                  <option value="complete">Complete</option>
                  <option value="incomplete">Incomplete</option>
                </select>
              </div>
              <div
                style={{ display: "flex", flexDirection: "row", gap: "0.5rem" }}
              >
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
              </div>
            </form>
          </ModalBody>
        </Modal>
      )}
    </>
  );
}

export default App;
