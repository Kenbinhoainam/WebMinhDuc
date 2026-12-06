import { createElement, type ComponentPropsWithoutRef, type ReactNode } from "react";

interface MotionStripProps {
    initial?: unknown;
    animate?: unknown;
    exit?: unknown;
    transition?: unknown;
    layout?: unknown;
    variants?: unknown;
    whileHover?: unknown;
    whileTap?: unknown;
}

type MotionElementProps<T extends keyof React.JSX.IntrinsicElements> = ComponentPropsWithoutRef<T> & MotionStripProps;

function createMotionElement<T extends keyof React.JSX.IntrinsicElements>(tag: T) {
    return function MotionAdapter(props: MotionElementProps<T>) {
        const {
            initial: _initial,
            animate: _animate,
            exit: _exit,
            transition: _transition,
            layout: _layout,
            variants: _variants,
            whileHover: _whileHover,
            whileTap: _whileTap,
            ...domProps
        } = props;
        return createElement(tag, domProps);
    };
}

export function AnimatePresence({ children }: { children?: ReactNode; initial?: boolean; mode?: string }) {
    return <>{children}</>;
}

export const motion = {
    div: createMotionElement("div"),
    li: createMotionElement("li"),
    span: createMotionElement("span"),
    section: createMotionElement("section"),
    ul: createMotionElement("ul"),
};
