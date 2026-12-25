import React from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  Link as MuiLink,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CalculateOutlinedIcon from "@mui/icons-material/CalculateOutlined";
import MenuBookOutlinedIcon from "@mui/icons-material/MenuBookOutlined";
import PhoneAndroidOutlinedIcon from "@mui/icons-material/PhoneAndroidOutlined";
import CodeOutlinedIcon from "@mui/icons-material/CodeOutlined";
import ApiOutlinedIcon from "@mui/icons-material/ApiOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import VerifiedUserOutlinedIcon from "@mui/icons-material/VerifiedUserOutlined";
import AccountBalanceOutlinedIcon from "@mui/icons-material/AccountBalanceOutlined";

import { TabTitle } from "../../../utils/generalFunction";
import { APP_NAME, ROUTES } from "../../../configs/constants";
import careerArticles from "../../../data/rwandaCareerArticles";
import { enrichCareerArticle } from "../../../utils/articleQualityUtils";
import MonetagAds from "../../../components/ads/MonetagAds";

const isNumericCell = (val) => /^[~+]?[\d,.\-%]+(\s*(RWF|USD|%))?$/i.test(String(val || "").trim());

const CareerArticlePage = () => {
  const { slug } = useParams();
  const nav = useNavigate();

  const rawArticle = careerArticles.find((a) => a.slug === slug);
  const article = React.useMemo(
    () => (rawArticle ? enrichCareerArticle(rawArticle, careerArticles) : null),
    [rawArticle]
  );

  if (!article) {
    TabTitle(`Article Not Found | ${APP_NAME}`);
    return (
      <Container maxWidth="md">
        <Box sx={{ py: 10, textAlign: "center" }}>
          <Typography variant="h4" fontWeight={700} gutterBottom>
            Article Not Found
          </Typography>
          <Typography color="text.secondary" sx={{ mb: 3 }}>
            The article you are looking for does not exist or has been moved.
          </Typography>
          <Button
            variant="contained"
            onClick={() => nav(`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`)}
          >
            Browse All Articles
          </Button>
        </Box>
      </Container>
    );
  }

  TabTitle(`${article.metaTitle || article.title} | ${APP_NAME}`);

  return (
    <Container maxWidth="md">
      <Box sx={{ py: { xs: 4, md: 7 } }}>
        <Button
          component={Link}
          to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`}
          startIcon={<ArrowBackIcon />}
          sx={{ mb: 3, textTransform: "none", fontWeight: 600 }}
        >
          Back to Career Advice
        </Button>

        <Stack spacing={1.5} sx={{ mb: 3 }}>
          <Typography
            variant="caption"
            sx={{
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: "primary.main",
            }}
          >
            {article.category} · {article.computedReadingTime || article.readingTime}
            {article.updatedLabel ? ` · ${article.updatedLabel}` : ""}
          </Typography>
          <Typography
            variant="h3"
            component="h1"
            fontWeight={800}
            sx={{ letterSpacing: "-0.02em", lineHeight: 1.18 }}
          >
            {article.title}
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ lineHeight: 1.65, fontWeight: 400 }}>
            {article.excerpt}
          </Typography>
        </Stack>

        {article.editorialMeta && (
          <Stack
            spacing={1}
            sx={{
              mb: 4,
              p: 1.75,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "action.hover",
            }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1}
              alignItems={{ xs: "flex-start", sm: "center" }}
              justifyContent="space-between"
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <VerifiedUserOutlinedIcon fontSize="small" color="primary" />
                <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                  Written by <strong>{article.editorialMeta.author}</strong> ·{" "}
                  {article.editorialMeta.reviewedBy} ({article.editorialMeta.lastReviewed})
                </Typography>
              </Stack>
              <Stack direction="row" spacing={1.5}>
                <MuiLink
                  component={Link}
                  to={`/${ROUTES.JOB_SEEKER.EDITORIAL_POLICY}`}
                  underline="hover"
                  variant="caption"
                  fontWeight={700}
                >
                  Editorial Policy
                </MuiLink>
                <MuiLink
                  component={Link}
                  to={`/${ROUTES.JOB_SEEKER.VERIFICATION_POLICY}`}
                  underline="hover"
                  variant="caption"
                  fontWeight={700}
                >
                  Verification Standards
                </MuiLink>
              </Stack>
            </Stack>
            {article.editorialMeta.methodology && (
              <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5 }}>
                <strong>Sources &amp; Methodology:</strong> {article.editorialMeta.methodology}
              </Typography>
            )}
          </Stack>
        )}

        {article.relatedTool && (
          <Card
            variant="outlined"
            sx={{
              mb: 4.5,
              borderRadius: 2,
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <CardContent
              sx={{
                p: { xs: 2.5, md: 3 },
                display: "flex",
                flexDirection: { xs: "column", sm: "row" },
                alignItems: { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                  <CalculateOutlinedIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle1" fontWeight={700}>
                    {article.relatedTool.title}
                  </Typography>
                </Stack>
                <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                  {article.relatedTool.description}
                </Typography>
              </Box>
              <Button
                component={Link}
                to={article.relatedTool.path}
                variant="contained"
                endIcon={<ArrowForwardIcon />}
                sx={{ flexShrink: 0, textTransform: "none", fontWeight: 700 }}
              >
                {article.relatedTool.ctaLabel || "Open Calculator"}
              </Button>
            </CardContent>
          </Card>
        )}

        {article.body.map((section, index) => (
          <Box key={index} sx={{ mb: 4.5 }}>
            <Typography
              variant="h5"
              component="h2"
              fontWeight={700}
              sx={{ mb: 1.5, letterSpacing: "-0.01em" }}
            >
              {section.heading}
            </Typography>
            {section.paragraphs?.map((p, pIdx) => (
              <Typography
                key={pIdx}
                color="text.secondary"
                sx={{ lineHeight: 1.8, mb: 1.5 }}
              >
                {p}
              </Typography>
            ))}
            {section.list && (
              <Box
                component="ul"
                sx={{
                  pl: 3,
                  mb: section.table || section.callout ? 2 : 0,
                  "& li": {
                    color: "text.secondary",
                    lineHeight: 1.8,
                    mb: 0.5,
                  },
                }}
              >
                {section.list.map((item, lIdx) => (
                  <li key={lIdx}>{item}</li>
                ))}
              </Box>
            )}
            {section.table && (
              <TableContainer
                sx={{
                  mt: 2,
                  mb: 2,
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 2,
                  bgcolor: "background.paper",
                }}
              >
                <Table size="small" aria-label={section.heading}>
                  <TableHead>
                    <TableRow sx={{ bgcolor: "action.hover" }}>
                      {section.table.columns.map((col, cIdx) => (
                        <TableCell
                          key={cIdx}
                          align={cIdx > 0 && isNumericCell(section.table.rows?.[0]?.[cIdx]) ? "right" : "left"}
                          sx={{ fontWeight: 700, whiteSpace: "nowrap", px: 1.5, fontSize: "0.82rem" }}
                        >
                          {col}
                        </TableCell>
                      ))}
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {section.table.rows.map((row, rIdx) => (
                      <TableRow key={rIdx} hover>
                        {row.map((cell, cIdx) => (
                          <TableCell
                            key={cIdx}
                            align={cIdx > 0 && isNumericCell(cell) ? "right" : "left"}
                            sx={{
                              px: 1.5,
                              fontSize: "0.83rem",
                              fontWeight: cIdx === 0 ? 600 : 400,
                              fontVariantNumeric: isNumericCell(cell) ? "tabular-nums" : "normal",
                              whiteSpace: isNumericCell(cell) ? "nowrap" : "normal",
                            }}
                          >
                            {cell}
                          </TableCell>
                        ))}
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                {section.table.caption && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ display: "block", px: 2, py: 1, borderTop: "1px solid", borderColor: "divider" }}
                  >
                    {section.table.caption}
                  </Typography>
                )}
              </TableContainer>
            )}
            {section.callout && (
              <Card
                variant="outlined"
                sx={{ mt: 2, borderRadius: 2, borderColor: "divider", bgcolor: "action.hover" }}
              >
                <CardContent sx={{ p: 2.25 }}>
                  <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                    {section.callout.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {section.callout.body}
                  </Typography>
                </CardContent>
              </Card>
            )}
          </Box>
        ))}

        {article.officialLinks?.length > 0 && (
          <Card
            variant="outlined"
            sx={{ mb: 4.5, borderRadius: 2, borderColor: "divider", bgcolor: "background.paper" }}
          >
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <AccountBalanceOutlinedIcon fontSize="small" color="primary" />
                <Typography variant="subtitle1" fontWeight={700}>
                  Official Rwanda Institutions &amp; Reference Portals
                </Typography>
              </Stack>
              <Stack spacing={1.25} divider={<Divider />}>
                {article.officialLinks.map((refLink) => (
                  <Box key={refLink.label}>
                    {refLink.internal ? (
                      <MuiLink
                        component={Link}
                        to={refLink.url}
                        underline="hover"
                        sx={{ fontWeight: 700, fontSize: "0.94rem" }}
                      >
                        {refLink.label}
                      </MuiLink>
                    ) : (
                      <MuiLink
                        href={refLink.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{ fontWeight: 700, fontSize: "0.94rem", display: "inline-flex", alignItems: "center", gap: 0.5 }}
                      >
                        {refLink.label} <OpenInNewIcon sx={{ fontSize: 13 }} />
                      </MuiLink>
                    )}
                    <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                      {refLink.note}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        )}

        {article.resources && (
          <Box sx={{ my: 5 }}>
            <Divider sx={{ mb: 4 }} />
            <Typography variant="h5" component="h2" fontWeight={700} sx={{ mb: 1 }}>
              Essential Books, Rwanda Apps, Open-Source Tools &amp; Public APIs
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Verified tools, literature, and live public economic feeds for budgeting and benchmarking salaries in Rwanda.
            </Typography>

            <Grid container spacing={2.5}>
              {article.resources.books?.length > 0 && (
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: "100%", borderRadius: 2, borderColor: "divider" }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <MenuBookOutlinedIcon fontSize="small" color="primary" />
                        <Typography variant="subtitle1" fontWeight={700}>
                          Recommended Books
                        </Typography>
                      </Stack>
                      <Stack spacing={1.75} divider={<Divider />}>
                        {article.resources.books.map((book) => (
                          <Box key={book.title}>
                            <MuiLink
                              href={book.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              underline="hover"
                              sx={{ fontWeight: 700, fontSize: "0.95rem", display: "inline-flex", alignItems: "center", gap: 0.5 }}
                            >
                              {book.title} <OpenInNewIcon sx={{ fontSize: 13 }} />
                            </MuiLink>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                              {book.author} · {book.focus}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                              {book.whyRwanda}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              {article.resources.apps?.length > 0 && (
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: "100%", borderRadius: 2, borderColor: "divider" }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <PhoneAndroidOutlinedIcon fontSize="small" color="primary" />
                        <Typography variant="subtitle1" fontWeight={700}>
                          Rwanda &amp; Budgeting Apps
                        </Typography>
                      </Stack>
                      <Stack spacing={1.75} divider={<Divider />}>
                        {article.resources.apps.map((app) => (
                          <Box key={app.name}>
                            <MuiLink
                              href={app.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              underline="hover"
                              sx={{ fontWeight: 700, fontSize: "0.95rem", display: "inline-flex", alignItems: "center", gap: 0.5 }}
                            >
                              {app.name} <OpenInNewIcon sx={{ fontSize: 13 }} />
                            </MuiLink>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                              {app.platform} · {app.purpose}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                              {app.detail}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              {article.resources.openSource?.length > 0 && (
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: "100%", borderRadius: 2, borderColor: "divider" }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <CodeOutlinedIcon fontSize="small" color="primary" />
                        <Typography variant="subtitle1" fontWeight={700}>
                          Open-Source Finance Software
                        </Typography>
                      </Stack>
                      <Stack spacing={1.75} divider={<Divider />}>
                        {article.resources.openSource.map((repo) => (
                          <Box key={repo.name}>
                            <MuiLink
                              href={repo.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              underline="hover"
                              sx={{ fontWeight: 700, fontSize: "0.95rem", display: "inline-flex", alignItems: "center", gap: 0.5 }}
                            >
                              {repo.name} <OpenInNewIcon sx={{ fontSize: 13 }} />
                            </MuiLink>
                            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                              {repo.license}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                              {repo.description}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              {article.resources.apis?.length > 0 && (
                <Grid item xs={12} md={6}>
                  <Card variant="outlined" sx={{ height: "100%", borderRadius: 2, borderColor: "divider" }}>
                    <CardContent sx={{ p: 2.5 }}>
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                        <ApiOutlinedIcon fontSize="small" color="primary" />
                        <Typography variant="subtitle1" fontWeight={700}>
                          Public APIs &amp; Official Tariff Sources
                        </Typography>
                      </Stack>
                      <Stack spacing={1.75} divider={<Divider />}>
                        {article.resources.apis.map((api) => (
                          <Box key={api.name}>
                            <Typography variant="subtitle2" fontWeight={700}>
                              {api.name}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="primary.main"
                              display="block"
                              sx={{ fontFamily: "monospace", wordBreak: "break-all", mb: 0.5 }}
                            >
                              {api.endpoint}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                              {api.auth} — {api.usage}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>
          </Box>
        )}

        <Divider sx={{ my: 5 }} />

        <Box sx={{ mb: 5 }}>
          <Typography variant="h5" component="h2" fontWeight={700} sx={{ mb: 2 }}>
            Key Takeaways
          </Typography>
          <Box
            component="ul"
            sx={{
              pl: 3,
              "& li": {
                color: "text.secondary",
                lineHeight: 1.8,
                mb: 0.75,
              },
            }}
          >
            {article.takeaways.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </Box>
        </Box>

        {article.faq && article.faq.length > 0 && (
          <Box sx={{ mb: 5 }}>
            <Typography variant="h5" component="h2" fontWeight={700} sx={{ mb: 2 }}>
              Frequently Asked Questions
            </Typography>
            {article.faq.map((item, index) => (
              <Card key={index} variant="outlined" sx={{ mb: 1.5, borderRadius: 2 }}>
                <CardContent>
                  <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                    {item.q}
                  </Typography>
                  <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>
                    {item.a}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        )}

        {article.relatedArticles?.length > 0 && (
          <Box sx={{ mb: 5 }}>
            <Typography variant="h5" component="h2" fontWeight={700} sx={{ mb: 2 }}>
              Related Rwanda Guides
            </Typography>
            <Grid container spacing={2}>
              {article.relatedArticles.map((rel) => (
                <Grid item xs={12} md={4} key={rel.slug}>
                  <Card variant="outlined" sx={{ height: "100%", borderRadius: 2 }}>
                    <CardActionArea
                      component={Link}
                      to={`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}/${rel.slug}`}
                      sx={{ height: "100%", display: "flex", flexDirection: "column", alignItems: "flex-start", p: 2 }}
                    >
                      <Chip label={rel.category} size="small" variant="outlined" sx={{ mb: 1 }} />
                      <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                        {rel.title}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.55 }}>
                        {rel.excerpt}
                      </Typography>
                    </CardActionArea>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        <Divider sx={{ mb: 4 }} />

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          {article.relatedTool && (
            <Button
              variant="contained"
              component={Link}
              to={article.relatedTool.path}
              endIcon={<ArrowForwardIcon />}
              sx={{ textTransform: "none", fontWeight: 700 }}
            >
              {article.relatedTool.ctaLabel || "Try Interactive Calculator"}
            </Button>
          )}
          <Button
            variant="outlined"
            onClick={() => nav(`/${ROUTES.JOB_SEEKER.CAREER_ADVICE}`)}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Browse All Articles
          </Button>
          <Button
            variant="outlined"
            onClick={() => nav(`/${ROUTES.JOB_SEEKER.JOBS_EN}`)}
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Browse Jobs
          </Button>
        </Stack>
        <MonetagAds placement="article" />
      </Box>
    </Container>
  );
};

export default CareerArticlePage;
