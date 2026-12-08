import "swiper/css";
import "swiper/css/pagination";

import React from "react";
import { Pagination, Autoplay } from "swiper";
import { Swiper, SwiperSlide } from "swiper/react";
import { Box, Button, Card, Stack, Typography } from "@mui/material";

import FeedbackCard from "../FeedbackCard";
import { SITE_RATINGS_UPDATED_EVENT } from "../../utils/siteRatingsUtils";
import {
  fetchSiteRatings,
  getVotedHelpfulIds,
  markSiteRatingHelpful,
  openFeedbackDialog,
} from "../../services/siteRatingsService";

const styles = {
  ".swiper-pagination": {
    bottom: "-5px !important",
  },
  ".swiper-wrapper": {
    paddingBottom: "30px",
  },
  ".swiper-pagination-bullet": {
    width: 12,
    height: 12,
    opacity: 0.45,
    backgroundColor: "#8b6bd4",
  },
  ".swiper-pagination-bullet-active": {
    width: 12,
    height: 12,
    opacity: 1,
  },
};

const FeedbackCarousel = () => {
  const [isLoading, setIsLoading] = React.useState(true);
  const [feedbacks, setFeedbacks] = React.useState([]);
  const [votedIds, setVotedIds] = React.useState(() => getVotedHelpfulIds());
  const [parentWidth, setParentWidth] = React.useState(0);
  const [col, setCol] = React.useState(3);

  React.useEffect(() => {
    const handleResize = () => {
      const el = document.getElementById("feed-back-carousel");
      if (el) setParentWidth(el.offsetWidth);
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  React.useEffect(() => {
    if (parentWidth < 600) {
      setCol(1);
    } else if (parentWidth < 900) {
      setCol(2);
    } else {
      setCol(3);
    }
  }, [parentWidth]);

  const loadRatings = React.useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await fetchSiteRatings();
      setFeedbacks(list);
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadRatings();
    const onUpdate = () => {
      setVotedIds(getVotedHelpfulIds());
      loadRatings();
    };
    window.addEventListener(SITE_RATINGS_UPDATED_EVENT, onUpdate);
    return () => window.removeEventListener(SITE_RATINGS_UPDATED_EVENT, onUpdate);
  }, [loadRatings]);

  return (
    <div id="feed-back-carousel">
      <Box sx={styles}>
        {isLoading ? (
          <Swiper
            slidesPerView={col}
            spaceBetween={24}
            pagination={{ clickable: true }}
            modules={[Pagination, Autoplay]}
          >
            {[1, 2, 3].map((item) => (
              <SwiperSlide key={item}>
                <FeedbackCard.Loading />
              </SwiperSlide>
            ))}
          </Swiper>
        ) : feedbacks.length === 0 ? (
          <Card variant="outlined" sx={{ p: 3, borderRadius: 2, textAlign: "center" }}>
            <Typography variant="h6" fontWeight={700} gutterBottom>
              No community reviews published yet
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Share your experience using Imyanya in 10 seconds — it helps every visitor across Rwanda.
            </Typography>
            <Stack direction="row" justifyContent="center">
              <Button
                variant="contained"
                onClick={() => openFeedbackDialog({ channel: "feedback_modal" })}
                sx={{ textTransform: "none", fontWeight: 700, borderRadius: 1.5 }}
              >
                Leave First Rating
              </Button>
            </Stack>
          </Card>
        ) : (
          <Swiper
            slidesPerView={col}
            spaceBetween={24}
            pagination={{ clickable: true }}
            autoplay={{ delay: 3200, disableOnInteraction: true }}
            modules={[Pagination, Autoplay]}
          >
            {feedbacks.map((value) => (
              <SwiperSlide key={value.id}>
                <FeedbackCard
                  id={value.id}
                  avatarUrl={value.avatarUrl}
                  fullName={value.reviewerName}
                  rating={value.rating}
                  reviewerRoleLabel={value.reviewerRoleLabel}
                  highlights={value.highlights}
                  content={value.comment}
                  helpfulCount={value.helpfulCount}
                  createdAt={value.createdAt}
                  hasVotedHelpful={votedIds.includes(String(value.id))}
                  onHelpful={() => markSiteRatingHelpful(value)}
                />
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </Box>
    </div>
  );
};

export default FeedbackCarousel;
