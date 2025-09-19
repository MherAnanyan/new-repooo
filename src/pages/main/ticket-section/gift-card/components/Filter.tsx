import InputField from "shared/ui/TextInput";

const Filter = () => {
  return (
    <>
      <InputField size="small" name="filters.search" label="Search" />
      <InputField
        size="small"
        name="filters.recipient_contact"
        label="Recipient"
      />
    </>
  );
};

export default Filter;
