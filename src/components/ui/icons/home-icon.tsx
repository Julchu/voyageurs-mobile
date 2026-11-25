// Generated from voyageurs-fe by scripts/sync-fe-icons.mjs. Do not edit.
import { View } from "react-native";
import { type IconProps, Path, Svg } from "./svg";
import { cn } from "cn";

// material-symbols:home-pin-outline-rounded
export const HomeIconUnfilled = (props: IconProps) => (
  <Svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path d="M9 13h2v-2.75h2V13h2V8.25l-3-2l-3 2zm3 6.35q3.05-2.8 4.525-5.087T18 10.2q0-2.725-1.737-4.462T12 4T7.738 5.738T6 10.2q0 1.775 1.475 4.063T12 19.35m-.7 1.85q-.35-.125-.625-.375Q9.05 19.325 7.8 17.9t-2.087-2.762t-1.275-2.575T4 10.2q0-3.75 2.413-5.975T12 2t5.588 2.225T20 10.2q0 1.125-.437 2.363t-1.275 2.575T16.2 17.9t-2.875 2.925q-.275.25-.625.375t-.7.125t-.7-.125M12 10" />
  </Svg>
);

// material-symbols:home-pin-rounded
export const HomeIcon = (props: IconProps) => (
  <Svg
    width="32"
    height="32"
    viewBox="0 0 24 24"
    {...props}
  >
    <Path d="M9 13h2v-2.75h2V13h2V8.25l-3-2l-3 2zm2.3 8.2q-.35-.125-.625-.375Q9.05 19.325 7.8 17.9t-2.087-2.762t-1.275-2.575T4 10.2q0-3.75 2.413-5.975T12 2t5.588 2.225T20 10.2q0 1.125-.437 2.363t-1.275 2.575T16.2 17.9t-2.875 2.925q-.275.25-.625.375t-.7.125t-.7-.125" />
  </Svg>
);

export const AnimatedHomeIcon = ({
  className,
  ...svgProps
}: IconProps) => {
  const shared = cn("h-10 w-10 stroke-[1.5]", className);

  return (
    <View className="relative h-6 w-6">
      <HomeIcon className={cn("absolute", shared)} {...svgProps} />
      <HomeIcon className={cn("animate-ping", shared)} {...svgProps} />
    </View>
  );
};