import { useAppTheme } from "@/contexts/AppThemeContext";

export function useColorScheme() {
  const { resolvedColorScheme } = useAppTheme();
  return resolvedColorScheme;
}
