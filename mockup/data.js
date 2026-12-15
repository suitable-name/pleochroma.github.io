window.GALLERY_DATA = {
  designs: [
    { id: 'a', letter: 'A', name: 'Live Builder', tagline: 'Live form beside the viewport' },
    { id: 'b', letter: 'B', name: 'Guided Build', tagline: 'Numbered workflow path' },
    { id: 'c', letter: 'C', name: 'Tier Desk', tagline: 'Bottom workspace dock' },
    { id: 'd', letter: 'D', name: 'Focus Canvas', tagline: 'Compact workspace switcher' },
    { id: 'e', letter: 'E', name: 'Design Journal', tagline: 'Persistent left workspace rail' },
    { id: 'f', letter: 'F', name: 'Constraint Studio', tagline: 'A three-pane, constraint-first workspace' }
  ],
  areas: [
    { num: '01', slug: 'home', title: 'Home', desc: 'Choose how to start or resume a design.' },
    { num: '02', slug: 'new-design', title: 'New design', desc: 'Start a blank 96-gear preform.' },
    { num: '03', slug: 'library-preview', title: 'Library preview', desc: 'Inspect saved stone previews and designs.' },
    { num: '04', slug: 'facet-pattern', title: 'Facet pattern', desc: 'Define angle, first index, and symmetry.' },
    { num: '05', slug: 'add-tier', title: 'Add tier', desc: 'Configure meet point and tier parameters.' },
    { num: '06', slug: 'invalid-meet', title: 'Invalid meet', desc: 'Geometry validation and constraint error state.' },
    { num: '07', slug: 'tier-added', title: 'Tier added', desc: 'Confirmed tier state in the cutting schedule.' },
    { num: '08', slug: 'angle-trial', title: 'Angle trial', desc: 'Test angle adjustments and optical feedback.' },
    { num: '09', slug: 'stone-and-light', title: 'Stone and light', desc: 'Material, refractive index, and light return.' },
    { num: '10', slug: 'cutting-bench', title: 'Cutting bench', desc: 'Interactive cutting progress and index tracking.' },
    { num: '11', slug: 'export', title: 'Export', desc: 'Export formats, diagrams, and cutting sheets.' }
  ],
  specialSlides: [
    {
      id: 'constraint-studio',
      num: 'S1',
      title: 'Constraint Studio only',
      subtitle: 'Additional states for option F only. Not part of the six-design comparison.',
      type: 'constraint-studio',
      sections: [
        {
          slug: 'width-relationship',
          title: 'Width relationship · proposed solve method',
          desc: 'Constraining edge length relative to girdle width W.'
        },
        {
          slug: 'review-blocked',
          title: 'Review blocked · restore a valid geometry constraint',
          desc: 'Optical review state when a tier loses a valid position constraint.'
        },
        {
          slug: 'solve-method-menu',
          title: 'Solve method menu · existing methods and proposed additions',
          desc: 'Choosing between Angle + index + meet, depth, two meets, and Relationship + meet.'
        }
      ]
    },
    {
      id: 'ui-foundations',
      num: 'S2',
      title: 'Compact accessibility & UI foundations',
      subtitle: 'Design-system and accessibility references outside the six-design comparison.',
      type: 'reference',
      items: [
        {
          file: 'assets/appendix/ref-compact-high-contrast.webp',
          title: 'Compact High Contrast',
          desc: 'High-contrast dark mode in a compact viewport.'
        },
        {
          file: 'assets/appendix/ref-ui-foundations.webp',
          title: 'UI Foundations',
          desc: 'Color tokens, typography, numeric rhythm, and workflow rules.'
        }
      ]
    }
  ]
};
