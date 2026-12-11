/**
 * The `ui` capability -- the page draws controls of the platform's, and the
 * platform draws what they open.
 * `capabilities: {ui: {claims: "all"}}` removes the platform's row of
 * controls and offers them all to the page. A list of "share", "comment" and
 * "people" takes those alone, and the row goes when nothing is left in it.
 * The platform still shows the artifact's labels.
 * Obtain the namespace with `await claude.use("ui")`; `null` means draw none.
 *
 * The tags `<claude-people>`, `<claude-comment>` and `<claude-share>` are
 * built on these calls and need no script. Empty, a tag draws the platform's
 * button, styled by `--claude-color`, `--claude-background`,
 * `--claude-radius`, `--claude-height` and `--claude-font-family`. Around an
 * element of the page's, it drives that element: put `hidden` on the tag, so
 * that nothing shows where `ui` is null. A tag shows itself only while its
 * state is not null, and sets these attributes from it: action, access,
 * label, description, open, disabled, badge, count, total. It needs a box,
 * so don't give it `display: contents`. `<claude-header>` is a row: what the page
 * puts inside it, then each control that the page doesn't draw elsewhere.
 */
declare namespace Claude {
  namespace ui {
    /** Rejection shape: `change` is not a function, or `at` is not an element. */
    interface UiError {
      code: "invalid_argument";
      message: string;
    }

    interface Options<State> {
      /** The page's button. Keyboard focus returns to it when what it
       * opened closes, and it stays pressable in comment mode. Leave it out
       * to hear the state, or to ask, without a button. */
      at?: HTMLElement;
      /** What the button should show: called at once, then at each change.
       * Null: not offered now, so hide the button. */
      change(state: State | null): void;
    }

    interface Control<Patch = { open: boolean }> {
      /** Ask to open or close. Opening needs the viewer's own click or key
       * press, so call it from one. The platform may decline. */
      set(patch: Patch): Promise<void>;
      /** Stop calling `change`. */
      release(): void;
    }

    /** Words are in the viewer's language, as plain text. Treat an unknown
     * `action` as "share", and an unknown `access` as absent. */
    interface Share {
      /** "export" opens a sheet with export options alone. "copy" copies the
       * link and opens nothing. */
      action: "share" | "export" | "copy";
      /** Who can open the artifact, if this viewer is allowed to know: the
       * owner alone, invited people, the organization, or anyone. */
      access?: "owner" | "users" | "org" | "public";
      label: string;
      /** Who can open the artifact, in words. */
      description?: string;
      open: boolean;
      /** Why it can't be used. */
      disabled?: string;
      /** Why the button shows a dot, such as a waiting access request. */
      badge?: string;
    }

    interface Comment {
      label: string;
      /** The label with the count, while that is above 0. */
      description?: string;
      /** `mode` or `list`. */
      open: boolean;
      /** Comment mode is on. */
      mode: boolean;
      /** The list of comments shows. */
      list: boolean;
      /** The list lies over the page, at its side. */
      covers: boolean;
      /** How many comments are unresolved. */
      count: number;
      /** The keys that press Comment, such as "alt+c". */
      shortcut?: string;
      /** Why it can't be used. */
      disabled?: string;
      /** Why the button shows a dot: comments this viewer hasn't seen. */
      badge?: string;
      /** For `caret`. Absent: hide it. */
      menu?: { label: string; open: boolean };
    }

    interface CommentOptions extends Options<Comment> {
      /** A second button, which opens the platform's menu of comment
       * options. With one, the list shows from that menu. Without one, it
       * shows and hides with comment mode. */
      caret?: HTMLElement;
      /** The row that the list should start below. Default: the buttons. */
      bar?: HTMLElement;
    }

    /** One member at a time. `menu` needs `caret`. `list: false` closes the list. `avoid` closes it
     * only if it lies over that element, such as a popup of the page's. */
    type CommentPatch =
      | { open: boolean }
      | { menu: boolean }
      | { list: false }
      | { avoid: Element };

    /** Null while nobody else is here, and for a public link's visitor. */
    interface People {
      /** The first few. `color` is a CSS color and `photo` a `data:` URL.
       * Names, initials and photos come where the organization allows it. */
      faces: {
        /** This face is Claude. */
        claude?: true;
        color?: string;
        name?: string;
        initials?: string;
        photo?: string;
      }[];
      total: number;
      /** The count in words. */
      label: string;
      open: boolean;
    }

    /** Opens the Share sheet, or does what `action` says. Only the viewer
     * closes the sheet. */
    function share(options: Options<Share>): Promise<Control>;

    /** Turns comment mode on or off. To read or place comments, use `comments`. */
    function comment(options: CommentOptions): Promise<Control<CommentPatch>>;

    /** The list of everyone here hangs from `at`, and needs it. */
    function people(options: Options<People>): Promise<Control>;
  }
}

interface ClaudeCapabilityMap {
  ui: typeof Claude.ui;
}
