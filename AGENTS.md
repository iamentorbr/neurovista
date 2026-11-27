<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep the commercial site for professionals on public pages and the invite-only patient assessment at `/paciente-acesso`; retain `/avaliacao` as a permanent redirect so previously shared links still work.
- Exclude patient assessment pages from search results and the sitemap; an unlisted URL is not authentication, so assessment submission continues to require a valid one-use access code.
- Professional report sections live in `src/lib/report-sections.ts` and are shared by the on-screen report and the PDF, so both always show the same six parts.
- Render saved consent through `consentSections` in both professional outputs, with explicit São Paulo time and original timestamps; never infer a guardian's identity from the assessed person's name.
