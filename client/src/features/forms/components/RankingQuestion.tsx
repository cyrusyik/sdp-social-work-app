import {
  RankList,
  type RankListItem,
} from "@/components/ui/organisms/RankList";

type RankingFieldProps = {
  label: string;
  items: RankListItem[];
  value: string[];
  onChange: (ids: string[]) => void;
};

export const RankingField = ({
  label,
  items,
  value,
  onChange,
}: RankingFieldProps) => {
  const ordered = value
    .map((id) => items.find((item) => item.id === id))
    .filter((item): item is RankListItem => !!item);

  return (
    <RankList
      title={label}
      items={ordered}
      onChange={(next) => onChange(next.map((item) => item.id))}
    />
  );
};

export default RankingField;