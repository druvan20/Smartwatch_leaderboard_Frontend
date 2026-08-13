import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { ChallengeService } from '../../../core/services/challenge.service';
import { FeatureTagBadgeComponent } from '../../../shared/components/feature-tag-badge/feature-tag-badge.component';
import { ExpiryCountdownPipe } from '../../../shared/pipes/expiry-countdown.pipe';
import { TagChipComponent } from '../../../shared/components/tag-chip/tag-chip.component';

@Component({
  selector: 'app-challenge-detail',
  standalone: true,
  imports: [
    AsyncPipe,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatTableModule,
    FeatureTagBadgeComponent,
    ExpiryCountdownPipe,
    TagChipComponent,
  ],
  templateUrl: './challenge-detail.component.html',
  styleUrl: './challenge-detail.component.scss',
})
export class ChallengeDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly challengeService = inject(ChallengeService);

  readonly columns = ['fullName', 'email', 'joinedAt'];

  readonly vm$ = this.route.paramMap.pipe(
    switchMap((params) => {
      const id = Number(params.get('id'));
      return this.challengeService.getChallenge(id).pipe(
        switchMap((challenge) =>
          this.challengeService.getChallengeParticipants(id).pipe(
            map((participants) => ({ loading: false, error: false, challenge, participants })),
          ),
        ),
        catchError(() => of({ loading: false, error: true, challenge: null, participants: null })),
        startWith({ loading: true, error: false, challenge: null, participants: null }),
      );
    }),
    takeUntilDestroyed(),
  );
}
