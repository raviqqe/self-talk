import { fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { TextArea } from "./TextArea.js";

it("renders", () => {
  expect(render(<TextArea onSubmit={() => {}} />).container).toMatchSnapshot();
});

it("triggers a submit callback on Shift + Enter", () => {
  const onSubmit = vi.fn();
  const { container } = render(<TextArea onSubmit={onSubmit} />);

  fireEvent.keyDown(container.firstElementChild!, {
    key: "Enter",
    shiftKey: true,
  });

  expect(onSubmit.mock.calls).toHaveLength(1);
});

it("triggers a submit callback on Ctrl + Enter", () => {
  const onSubmit = vi.fn();
  const { container } = render(<TextArea onSubmit={onSubmit} />);

  fireEvent.keyDown(container.firstElementChild!, {
    ctrlKey: true,
    key: "Enter",
  });

  expect(onSubmit.mock.calls).toHaveLength(1);
});

it("triggers a submit callback on Alt + Enter", () => {
  const onSubmit = vi.fn();
  const { container } = render(<TextArea onSubmit={onSubmit} />);

  fireEvent.keyDown(container.firstElementChild!, {
    altKey: true,
    key: "Enter",
  });

  expect(onSubmit.mock.calls).toHaveLength(1);
});

it("does not trigger a submit callback on Enter", () => {
  const onSubmit = vi.fn();
  const { container } = render(<TextArea onSubmit={onSubmit} />);

  fireEvent.keyDown(container.firstElementChild!, {
    keyCode: 13,
  });

  expect(onSubmit.mock.calls).toHaveLength(0);
});

describe("Tab", () => {
  const execCommand = vi.fn((_command: string, _ui: boolean, text: string) => {
    const textArea = document.activeElement as HTMLTextAreaElement;

    textArea.setRangeText(
      text,
      textArea.selectionStart,
      textArea.selectionEnd,
      "end",
    );

    return fireEvent.input(textArea);
  });

  beforeEach(() => {
    execCommand.mockClear();
    Object.defineProperty(document, "execCommand", {
      configurable: true,
      value: execCommand,
    });
  });

  afterEach(() => {
    Reflect.deleteProperty(document, "execCommand");
  });

  const renderTextArea = (onChange: (text: string) => void) => {
    const textArea = render(
      <TextArea
        defaultValue="foobar"
        onChange={({ target }) => onChange(target.value)}
        onSubmit={() => {}}
      />,
    ).container.querySelector("textarea")!;

    textArea.setSelectionRange(3, 3);

    return textArea;
  };

  it("inserts two spaces at a caret", () => {
    const onChange = vi.fn();
    const textArea = renderTextArea(onChange);

    expect(fireEvent.keyDown(textArea, { key: "Tab" })).toBe(false);
    expect(execCommand.mock.calls).toEqual([["insertText", false, "  "]]);
    expect(onChange.mock.calls).toEqual([["foo  bar"]]);
    expect(textArea.selectionStart).toBe(5);
    expect(textArea.selectionEnd).toBe(5);
  });

  it("replaces a selection with two spaces", () => {
    const onChange = vi.fn();
    const textArea = renderTextArea(onChange);

    textArea.setSelectionRange(1, 5);

    expect(fireEvent.keyDown(textArea, { key: "Tab" })).toBe(false);
    expect(onChange.mock.calls).toEqual([["f  r"]]);
    expect(textArea.selectionStart).toBe(3);
    expect(textArea.selectionEnd).toBe(3);
  });

  it.each([
    ["with Shift", { shiftKey: true }],
    ["with Ctrl", { ctrlKey: true }],
    ["with Alt", { altKey: true }],
    ["with Meta", { metaKey: true }],
    ["during IME composition", { isComposing: true }],
  ])("keeps the default behavior %s", (_, options) => {
    const onChange = vi.fn();

    expect(
      fireEvent.keyDown(renderTextArea(onChange), { key: "Tab", ...options }),
    ).toBe(true);
    expect(execCommand.mock.calls).toHaveLength(0);
    expect(onChange.mock.calls).toHaveLength(0);
  });
});
