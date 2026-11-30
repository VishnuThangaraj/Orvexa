import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import {
  getLabelIdFromCategory,
  isLabelCategory,
  isMailSystemView,
  makeLabelCategory,
  type MailMenuItem,
} from "../constants/mail.constants";

export const resolveActiveItemFromSearchParams = (
  searchParams: URLSearchParams,
  fallback: string = "inbox",
): string => {
  const view = searchParams.get("view");
  const labelId = searchParams.get("labelId");

  if (view === "label" && labelId && /^\d+$/.test(labelId)) {
    return makeLabelCategory(labelId);
  }
  if (labelId && /^\d+$/.test(labelId) && !view) {
    return makeLabelCategory(labelId);
  }
  if (view && isMailSystemView(view)) {
    return view;
  }
  return fallback;
};

export const useMail = (defaultActive: string = "inbox") => {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeItem = useMemo(
    () => resolveActiveItemFromSearchParams(searchParams, defaultActive),
    [searchParams, defaultActive],
  );

  const activeLabelId = useMemo(
    () => getLabelIdFromCategory(activeItem),
    [activeItem],
  );

  const handleSelectItem = useCallback(
    (id: string) => {
      const next = new URLSearchParams(searchParams);
      next.delete("threadId");

      if (isLabelCategory(id)) {
        const labelId = getLabelIdFromCategory(id);
        if (labelId) {
          next.set("view", "label");
          next.set("labelId", labelId);
        } else {
          next.delete("view");
          next.delete("labelId");
        }
      } else if (id === "inbox") {
        next.delete("view");
        next.delete("labelId");
      } else if (isMailSystemView(id)) {
        next.set("view", id);
        next.delete("labelId");
      } else {
        next.delete("view");
        next.delete("labelId");
      }

      setSearchParams(next);
    },
    [searchParams, setSearchParams],
  );

  const handleSelect = useCallback(
    (item: MailMenuItem) => {
      handleSelectItem(item.id);
    },
    [handleSelectItem],
  );

  return {
    activeId: activeItem,
    activeItem,
    activeLabelId,
    setActiveItem: handleSelectItem,
    handleSelectItem,
    handleSelect,
    onSelectItem: handleSelectItem,
  };
};

export default useMail;
