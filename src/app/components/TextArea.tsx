import {
  type JSX,
  type KeyboardEvent,
  type TextareaHTMLAttributes,
  useEffect,
  useRef,
  useState,
} from "react";
import styles from "./TextArea.module.css";

interface Props extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  onSubmit: () => void;
}

export const TextArea = ({
  onSubmit,
  ...textAreaProps
}: Props): JSX.Element => {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused && ref.current) {
      ref.current.focus();
      setFocused(true);
    }
  }, [focused, ref]);

  return (
    <textarea
      className={styles.root}
      onKeyDown={(event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (
          event.key === "Enter" &&
          (event.altKey || event.ctrlKey || event.shiftKey)
        ) {
          onSubmit();
          event.preventDefault();
        } else if (
          event.key === "Tab" &&
          !(
            event.altKey ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.nativeEvent.isComposing
          )
        ) {
          // Use the deprecated API to keep the insertion in the undo history.
          document.execCommand("insertText", false, "  ");
          event.preventDefault();
        }
      }}
      ref={ref}
      {...textAreaProps}
    />
  );
};
