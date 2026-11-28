// app/(main)/(tabs)/create.tsx   (temporary)
import { router } from "expo-router";
import { Button } from "@/components/ui/atoms/Button";
import { Screen } from "@/components/ui/atoms/Screen";
import { FORMS } from "@/features/forms/utils/forms";

export default function Create() {
  return (
    <Screen>
      {Object.keys(FORMS).map((id) => (
        <Button
          key={id}
          label={id}
          accessibilityLabel={id}
          variant="secondary"
          onPress={() => router.push({ pathname: "/forms/[id]", params: { id } })}
        />
      ))}
    </Screen>
  );
}