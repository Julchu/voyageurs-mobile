import { styled } from "nativewind";
import BaseSvg, { Path as BasePath, type SvgProps } from "react-native-svg";

export type IconProps = SvgProps & { className?: string };

const StyledSvg = styled(BaseSvg, {
  className: {
    target: "style",
    nativeStyleMapping: { width: true, height: true, fill: true, stroke: true, color: true },
  },
});

const SIZE_CLASS = /(^|\s)(size|w|h)-/;

/**
 * An Svg that takes size, fill, stroke and text color classes like the web icons. A size class beats the default width and height, as in CSS.
 * animate-* classes crash on it (Reanimated can't animate an Svg's transform), so animate a View around it instead.
 */
export const Svg = ({ className = "", width, height, ...props }: IconProps) => {
  const defaultSize = SIZE_CLASS.test(className) ? {} : { width, height };
  return <StyledSvg {...props} {...defaultSize} className={className} />;
};

/** A Path that takes fill, stroke and opacity classes. */
export const Path = styled(BasePath, {
  className: {
    target: false,
    nativeStyleMapping: { fill: true, stroke: true, opacity: true },
  },
});
