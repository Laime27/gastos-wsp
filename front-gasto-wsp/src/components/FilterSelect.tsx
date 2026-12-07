import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Option } from "@/types/PaginationType";

const ALL = "__all__";

interface FilterSelectProps {
  label: string;
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  allLabel?: string;
}

export const FilterSelect = ({
  label,
  value,
  options,
  onChange,
  allLabel = "Todos",
}: FilterSelectProps) => (
  <Select value={value || ALL} onValueChange={(next) => onChange(next === ALL ? "" : next)}>
    <SelectTrigger aria-label={label} className="w-full sm:w-44">
      <SelectValue placeholder={label} />
    </SelectTrigger>
    <SelectContent>
      <SelectItem value={ALL}>{allLabel}</SelectItem>
      {options.map((option) => (
        <SelectItem key={option.value} value={option.value}>
          {option.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);
