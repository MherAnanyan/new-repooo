import { useSelector } from "react-redux";
import { userStates } from "resources/index";
import useTranslation from "shared/hooks/useTranslation";
import BasicSelect from "shared/ui/Select";
import InputField from "shared/ui/TextInput";
import { selectAllRoles } from "store/slices/role";

const Filter = () => {
  const { t } = useTranslation();
  const rolesList = useSelector(selectAllRoles);

  return (
    <>
      <InputField
        size="small"
        name="filters.search"
        label={t("Search")}
        requireFormatValidation={false}
      />
      <BasicSelect
        size="small"
        name="filters.roleId"
        label={t("Role")}
        defaultValue=""
        options={rolesList}
      />
      <BasicSelect
        size="small"
        name="filters.state"
        label={t("State")}
        options={userStates}
        defaultValue=""
      />
    </>
  );
};

export default Filter;
