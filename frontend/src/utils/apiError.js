export const getApiErrorMessage = (error) => {
  // Server returned an error response
  if (error.response) {
    const data = error.response.data;

    if (typeof data?.message === "string") {
      return data.message;
    }

    if (typeof data?.error === "string") {
      return data.error;
    }

    return `Request failed with status ${error.response.status}.`;
  }

  // Request was sent but no response arrived
  if (error.request) {
    return "Cannot connect to the server. Please check that the backend is running.";
  }

  // Error occurred while setting up the request
  return error.message || "Something went wrong. Please try again.";
};

export default getApiErrorMessage;