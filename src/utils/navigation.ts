import { NavigateFunction } from "react-router-dom";

/**
 * Navigate back or to home if no history exists
 * Fixes issues where back button doesn't work when there's no history
 */
export const navigateBack = (navigate: NavigateFunction) => {
  if (window.history.length > 1) {
    navigate(-1);
  } else {
    navigate("/");
  }
};
