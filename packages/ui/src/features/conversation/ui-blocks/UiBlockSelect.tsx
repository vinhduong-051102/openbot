import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@openbot/ui";
import { createMemo, createUniqueId, useContext } from "solid-js";
import { FieldContext } from "../../../form";

export interface UiBlockSelectProps {
  label: string;
  options: readonly string[];
  value: string;
  emptyLabel?: string | undefined;
  required?: boolean | undefined;
  disabled?: boolean | undefined;
  inline?: boolean | undefined;
  format?: ((option: string) => string) | undefined;
  onChange(value: string): void;
}

interface Row {
  option: string;
}

const rowKey = (row: Row) => `option-${encodeURIComponent(row.option)}`;

export function UiBlockSelect(props: UiBlockSelectProps) {
  const field = useContext(FieldContext);
  const ownId = createUniqueId();
  const rows = createMemo((): Row[] => {
    const unique = new Set(props.options);
    const options = props.emptyLabel !== undefined && !props.required ? ["", ...unique] : [...unique];
    return options.map((option) => ({ option }));
  });
  const selected = () => (props.value ? (rows().find(({ option }) => option === props.value) ?? null) : null);
  const shown = (option: string) => (option ? (props.format?.(option) ?? option) : (props.emptyLabel ?? option));
  return (
    <Select<Row>
      class={props.inline ? "ui-block-select-inline" : "ui-block-select"}
      options={rows()}
      optionValue={rowKey}
      optionTextValue={(row) => shown(row.option)}
      value={selected()}
      placeholder={props.emptyLabel}
      disabled={props.disabled === true}
      placement="bottom-start"
      sameWidth={!props.inline}
      onChange={(row) => {
        if (row !== null && row.option !== props.value) props.onChange(row.option);
      }}
      itemComponent={(item) => <SelectItem item={item.item}>{shown(item.item.rawValue.option)}</SelectItem>}
    >
      <SelectTrigger
        id={field?.controlId ?? ownId}
        aria-label={props.label}
        aria-describedby={field?.describedBy}
        aria-invalid={field?.invalid ? "true" : undefined}
      >
        <SelectValue<Row>>
          {(state) => {
            const row: Row | undefined = state.selectedOption();
            return row && shown(row.option);
          }}
        </SelectValue>
      </SelectTrigger>
      <SelectContent />
    </Select>
  );
}
