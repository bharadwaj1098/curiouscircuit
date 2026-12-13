import katex from 'katex';
import { defineHastPlugin, htmlToHast } from 'satteri';

// Astro 7's native Sätteri parser handles $inline$ and $$display$$ math.
// Render on the server, so mathematics needs no browser JavaScript.
export const researchTypography = defineHastPlugin({
  name: 'research-typography',
  element: {
    filter: ['code', 'pre', 'table'],
    visit(node, ctx) {
      if (node.tagName === 'table') {
        ctx.wrapNode(node, {
          type: 'element', tagName: 'div',
          properties: { className: ['table-scroll'], tabIndex: 0, role: 'region', ariaLabel: 'Scrollable data table' },
          children: [],
        });
        return;
      }
      if (node.tagName === 'pre') {
        ctx.setProperty(node, 'tabIndex', 0);
        ctx.setProperty(node, 'ariaLabel', 'Code or experiment output');
        return;
      }
      const classes = node.properties.className;
      if (!Array.isArray(classes) || !classes.includes('language-math')) return;
      const parent = ctx.parent(node);
      const block = parent?.type === 'element' && parent.tagName === 'pre';
      const rendered = katex.renderToString(ctx.textContent(node), {
        displayMode: block || classes.includes('math-display'),
        throwOnError: true,
        strict: 'error',
        trust: false,
        output: 'htmlAndMathml',
      });
      const tree = htmlToHast(rendered, { fragment: true });
      if (tree.type === 'root') ctx.replaceNode(block ? parent : node, tree.children);
    },
  },
});
