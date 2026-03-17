'use client';

import StarIcon from "@mui/icons-material/Star";
import VerifiedIcon from "@mui/icons-material/Verified";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  LinearProgress,
  Rating,
  Stack,
  Typography,
} from "@mui/material";

import type { MaskedVendorCardData } from "../types/job.types";

export interface VendorMatchCardProps {
  vendor: MaskedVendorCardData;
  onRequestQuote?: (vendorId: string) => void;
}

function scoreColor(score: number): "success" | "warning" | "inherit" {
  if (score > 75) return "success";
  if (score >= 50) return "warning";
  return "inherit";
}

export function VendorMatchCard({ vendor, onRequestQuote }: VendorMatchCardProps) {
  const visibleServices = vendor.services.slice(0, 3);
  const remaining = Math.max(0, vendor.services.length - visibleServices.length);

  return (
    <Card elevation={0} variant='outlined' sx={{ width: "100%" }}>
      <CardContent>
        <Stack spacing={1.5}>
          <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={2}>
            <Stack direction='row' spacing={1} sx={{ minWidth: 0 }}>
              <Typography noWrap variant='h6'>
                {vendor.businessName}
              </Typography>
              {vendor.isVerified ? <Chip color='success' icon={<VerifiedIcon />} label='Verified' size='small' /> : null}
              {vendor.subscriptionTier === "PRO" ? (
                <Chip
                  icon={<StarIcon />}
                  label='PRO'
                  size='small'
                  sx={{ bgcolor: "secondary.main", color: "secondary.contrastText" }}
                />
              ) : null}
            </Stack>
          </Stack>

          <Stack direction='row' flexWrap='wrap' gap={1}>
            {visibleServices.map((service) => (
              <Chip key={service} label={service.replaceAll("_", " ")} size='small' />
            ))}
            {remaining ? <Chip label={`+${remaining} more`} size='small' variant='outlined' /> : null}
          </Stack>

          <Stack alignItems='center' direction='row' justifyContent='space-between' spacing={2}>
            <Typography color='text.secondary' variant='body2'>
              {vendor.city}
            </Typography>
            <Stack alignItems='center' direction='row' spacing={1}>
              <Rating readOnly precision={0.1} size='small' value={vendor.avgRating} />
              <Typography color='text.secondary' variant='body2'>
                {vendor.avgRating.toFixed(1)}
              </Typography>
            </Stack>
          </Stack>

          <Stack direction='row' justifyContent='space-between' spacing={2}>
            <Typography color='text.secondary' variant='body2'>
              Typical turnaround: {vendor.turnaroundDays} days
            </Typography>
            <Typography color='text.secondary' variant='body2'>
              {vendor.totalJobsCompleted} jobs completed
            </Typography>
          </Stack>

          <Box>
            <Stack direction='row' justifyContent='space-between' sx={{ mb: 0.5 }}>
              <Typography color='text.secondary' variant='caption'>
                Match score
              </Typography>
              <Typography color='text.secondary' variant='caption'>
                {vendor.matchScore}/100
              </Typography>
            </Stack>
            <LinearProgress color={scoreColor(vendor.matchScore)} value={vendor.matchScore} variant='determinate' />
          </Box>
        </Stack>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button
          color='secondary'
          onClick={() => onRequestQuote?.(vendor.vendorId)}
          variant='outlined'
        >
          Request Quote
        </Button>
      </CardActions>
    </Card>
  );
}
