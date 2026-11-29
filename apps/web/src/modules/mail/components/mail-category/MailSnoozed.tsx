import React from "react";
import { Archive } from "lucide-react";
import useSnoozed from "../../hooks/use-mail.snoozed";
import { useMailStore } from "../../store/mail.store";
import MailCategoryView from "./MailCategoryView";

const MailSnoozed: React.FC = () => {
  const { page, limit } = useMailStore();
  const { data, isLoading, isError, error } = useSnoozed({ page, limit });

  return (
    <MailCategoryView
      category="snoozed"
      data={data}
      isLoading={isLoading}
      isError={isError}
      error={error}
      emptyIcon={Archive}
      emptyTitle="No archived messages"
      emptyDescription="Messages you archive will appear here."
      errorLabel="Error loading archived messages"
    />
  );
};

export default MailSnoozed;
