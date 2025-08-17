import React from "react";
import Form from "../components/Form";

const FormPage = ({ onSubmit, fetchData }) => {
  return <Form onSubmit={onSubmit} fetchData={fetchData} />;
};

export default FormPage;
